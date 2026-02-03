// app/dashboard/leader/library/page.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/student/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, BookOpen, Users, CreditCard, Ban, ChevronLeft, ChevronRight, BookMarked, Clock, Eye, AlertCircle } from "lucide-react";

interface Book {
    id: string;
    title: string;
    author: string;
    isbn: string;
    category: string;
    subCategory?: string;
    coverUrl: string;
    publisher: string;
    publicationYear: number;
    description: string;
    totalCopies: number;
    availableCopies: number;
    isTakeawayAvailable: boolean;
    location: string;
    language: string;
    pages: number;
    createdAt: string;
    updatedAt: string;
}

interface ApiResponse {
    books: Book[];
    total: number;
    availableCount: number;
    borrowedCount: number;
    error?: string;
}

interface UserData {
    id: string;
    email: string;
    role: string;
    fullName: string;
    profileImage?: string;
    activated: boolean;
    studentId?: string;
    borrowingStatus?: {
        canBorrow: boolean;
        borrowedCount: number;
        maxBorrowLimit: number;
        fineAmount: number;
        isBanned: boolean;
        banReason?: string;
    };
}

const BOOKS_PER_PAGE = 9;

function AvailabilityBadge({ available, copies }: { available: boolean; copies: number }) {
    if (copies === 0) {
        return (
            <Badge className="bg-red-100 text-red-700 border-red-200 flex items-center gap-1">
                <Ban size={14} />
                Out of Stock
            </Badge>
        );
    }
    if (!available) {
        return (
            <Badge className="bg-orange-100 text-orange-700 border-orange-200 flex items-center gap-1">
                <Clock size={14} />
                Reading Room Only
            </Badge>
        );
    }
    return (
        <Badge className="bg-green-100 text-green-700 border-green-200 flex items-center gap-1">
            <BookMarked size={14} />
            Available
        </Badge>
    );
}

function BookCard({ book }: { book: Book }) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-200 group">
            <div className="relative mb-4">
                <div className="w-full h-60 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center overflow-hidden">
                    {book.coverUrl ? (
                        <img
                            src={book.coverUrl}
                            alt={`Cover of ${book.title}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            loading="lazy"
                        />
                    ) : (
                        <BookOpen className="w-16 h-16 text-gray-400" />
                    )}
                </div>
                <div className="absolute top-3 right-3">
                    <AvailabilityBadge available={book.isTakeawayAvailable} copies={book.availableCopies} />
                </div>
            </div>

            <div className="space-y-3">
                <Link
                    href={`/dashboard/student/library/book/${book.id}`}
                    className="block group-hover:text-indigo-600 transition-colors duration-200"
                >
                    <h3 className="font-bold text-gray-900 text-lg leading-tight line-clamp-2 group-hover:text-indigo-600">
                        {book.title}
                    </h3>
                </Link>

                <div className="space-y-1">
                    <p className="text-gray-600 text-sm">by {book.author}</p>
                    <p className="text-gray-500 text-xs">ISBN: {book.isbn}</p>
                </div>

                <p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
                    {book.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-100">
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                        {book.category}
                    </Badge>
                    {book.subCategory && (
                        <Badge variant="outline" className="bg-gray-50 text-gray-600">
                            {book.subCategory}
                        </Badge>
                    )}
                    <div className="text-sm text-gray-600 ml-auto">
                        <span className={book.availableCopies > 0 ? "text-green-600 font-semibold" : "text-red-600"}>
                            {book.availableCopies}/{book.totalCopies}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function LibraryPage() {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<UserData | null>(null);
    const [books, setBooks] = useState<Book[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState<string>("All");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [filterAvailability, setFilterAvailability] = useState<string>("all");

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setError(null);

                // Get user from localStorage for UI display
                const storedUser = localStorage.getItem("user");
                if (storedUser) {
                    try {
                        const parsedUser = JSON.parse(storedUser) as UserData;
                        setUser(parsedUser);
                        
                        if (parsedUser.role !== 'student') {
                            setError("Library is only available for students");
                            setLoading(false);
                            return;
                        }
                    } catch (parseError) {
                        console.error('Failed to parse user data:', parseError);
                        // Continue without user data
                    }
                }

                console.log('Fetching library data from API...');
                
                // Fetch library books
                const response = await fetch('/api/students/library', {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (response.ok) {
                    const data = await response.json() as ApiResponse;
                    console.log('Library data received successfully');
                    
                    setBooks(data.books || []);
                    setError(null);
                    
                    console.log(`Loaded ${data.books?.length || 0} books`);
                } else {
                    let errorText = `HTTP ${response.status}: ${response.statusText}`;
                    try {
                        const errorData = await response.json();
                        errorText = errorData.error || JSON.stringify(errorData);
                    } catch {
                        try {
                            errorText = await response.text();
                        } catch {
                            console.error('Failed to read error response body');
                        }
                    }

                    console.error('API Error details:', errorText);

                    if (response.status === 401) {
                        localStorage.removeItem("user");
                        setError('Session expired. Please log in again.');
                    } else if (response.status === 403) {
                        setError('Access denied. Library is only available for students.');
                    } else if (response.status === 404) {
                        // 404 means no books found - return empty books
                        setBooks([]);
                        setError(null); // Don't show error for 404
                        return;
                    } else if (response.status === 500) {
                        setError(`Server error: ${errorText}`);
                    } else {
                        setError(`Failed to load library books: ${errorText}`);
                    }
                    
                    // Set empty books on any error
                    setBooks([]);
                }
            } catch (err) {
                console.error('Error fetching data:', err);
                const errorMessage = err instanceof Error ? err.message : "Failed to load library data";
                setError(errorMessage);
                setBooks([]);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    // Get unique categories
    const categories = useMemo(() => {
        const cats = Array.from(new Set(books.map((b) => b.category))).filter(c => c).sort();
        return ["All", ...cats];
    }, [books]);

    // Filter books
    const filteredBooks = useMemo(() => {
        let filtered = books;
        
        if (selectedCategory !== "All") {
            filtered = filtered.filter((b) => b.category === selectedCategory);
        }
        
        if (filterAvailability !== "all") {
            if (filterAvailability === "available") {
                filtered = filtered.filter((b) => b.availableCopies > 0);
            } else if (filterAvailability === "takeaway") {
                filtered = filtered.filter((b) => b.isTakeawayAvailable && b.availableCopies > 0);
            } else if (filterAvailability === "reference") {
                filtered = filtered.filter((b) => !b.isTakeawayAvailable);
            }
        }
        
        if (searchQuery) {
            filtered = filtered.filter((b) =>
                b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
                b.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                b.isbn.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        
        return filtered;
    }, [books, selectedCategory, filterAvailability, searchQuery]);

    const totalPages = Math.ceil(filteredBooks.length / BOOKS_PER_PAGE);
    const paginatedBooks = filteredBooks.slice(
        (currentPage - 1) * BOOKS_PER_PAGE,
        currentPage * BOOKS_PER_PAGE
    );

    // Statistics
    const totalBooks = books.length;
    const availableBooks = books.filter(b => b.availableCopies > 0).length;
    const borrowedBooks = books.reduce((sum, book) => sum + (book.totalCopies - book.availableCopies), 0);
    const uniqueCategories = new Set(books.map(b => b.category)).size;

    // User borrowing stats
    const canBorrow = user?.borrowingStatus?.canBorrow ?? true;
    const borrowedCount = user?.borrowingStatus?.borrowedCount ?? 0;
    const maxBorrowLimit = user?.borrowingStatus?.maxBorrowLimit ?? 5;
    const fineAmount = user?.borrowingStatus?.fineAmount ?? 0;
    const isBanned = user?.borrowingStatus?.isBanned ?? false;

    return (
        <DashboardLayout loading={loading} user={user}>
            <div className="space-y-8 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Library Catalog</h1>
                        <p className="text-gray-600 mt-1">Discover and borrow from our extensive collection of books</p>
                    </div>
                    {!loading && (
                        <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 text-sm py-1 px-3">
                            {books.length} Books
                        </Badge>
                    )}
                </div>

                {/* Error Message */}
                {error && !loading && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                        <p className="text-red-700 font-medium">{error}</p>
                    </div>
                )}

                {/* User Status */}
                {!loading && user && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-2">
                                <h3 className="font-semibold text-gray-900">Your Library Status</h3>
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex items-center gap-2">
                                        <Badge className={`${canBorrow ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200'}`}>
                                            {canBorrow ? 'Can Borrow' : 'Cannot Borrow'}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <BookMarked className="w-4 h-4 text-gray-400" />
                                        <span className="text-sm text-gray-600">
                                            {borrowedCount}/{maxBorrowLimit} books borrowed
                                        </span>
                                    </div>
                                    {fineAmount > 0 && (
                                        <div className="flex items-center gap-2">
                                            <CreditCard className="w-4 h-4 text-red-400" />
                                            <span className="text-sm text-red-600">
                                                ${fineAmount.toFixed(2)} in fines
                                            </span>
                                        </div>
                                    )}
                                    {isBanned && (
                                        <div className="flex items-center gap-2">
                                            <Ban className="w-4 h-4 text-red-400" />
                                            <span className="text-sm text-red-600">
                                                Borrowing suspended
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <Link
                                href="/dashboard/student/library/borrowed"
                                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
                            >
                                <Eye size={20} />
                                View My Borrowings
                            </Link>
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
                {!loading && books.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BookOpen className="w-6 h-6 text-indigo-200" />
                                <div className="text-indigo-200 text-sm font-medium">Total Books</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{totalBooks}</div>
                            <div className="text-indigo-200 text-sm">Library Collection</div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <BookMarked className="w-6 h-6 text-green-200" />
                                <div className="text-green-200 text-sm font-medium">Available</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{availableBooks}</div>
                            <div className="text-green-200 text-sm">Ready to Borrow</div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Users className="w-6 h-6 text-blue-200" />
                                <div className="text-blue-200 text-sm font-medium">Borrowed</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{borrowedBooks}</div>
                            <div className="text-blue-200 text-sm">Currently Checked Out</div>
                        </div>

                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <Eye className="w-6 h-6 text-amber-200" />
                                <div className="text-amber-200 text-sm font-medium">Categories</div>
                            </div>
                            <div className="text-3xl font-bold mb-1">{uniqueCategories}</div>
                            <div className="text-amber-200 text-sm">Unique Genres</div>
                        </div>
                    </div>
                )}

                {/* Search and Filters */}
                {!loading && books.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                            {/* Search Bar */}
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder="Search books by title, author, ISBN, or description..."
                                        value={searchQuery}
                                        onChange={(e) => {
                                            setSearchQuery(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                            </div>

                            {/* Filters */}
                            <div className="flex items-center gap-3">
                                <Filter className="w-5 h-5 text-gray-400" />
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => {
                                        setSelectedCategory(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    {categories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    value={filterAvailability}
                                    onChange={(e) => {
                                        setFilterAvailability(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                >
                                    <option value="all">All Books</option>
                                    <option value="available">Available Now</option>
                                    <option value="takeaway">Can Take Home</option>
                                    <option value="reference">Reference Only</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Results Info */}
                {!loading && books.length > 0 && (
                    <div className="flex items-center justify-between">
                        <div className="text-gray-600">
                            Showing {((currentPage - 1) * BOOKS_PER_PAGE) + 1} to {Math.min(currentPage * BOOKS_PER_PAGE, filteredBooks.length)} of {filteredBooks.length} books
                        </div>
                        <div className="flex gap-2">
                            {searchQuery && (
                                <Badge variant="outline" className="bg-gray-50 text-gray-600">
                                    Search: &quot;{searchQuery}&quot;
                                </Badge>
                            )}
                            {selectedCategory !== "All" && (
                                <Badge variant="outline" className="bg-blue-50 text-blue-600">
                                    {selectedCategory}
                                </Badge>
                            )}
                        </div>
                    </div>
                )}

                {/* Books Grid */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {loading ? (
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6">
                                        <Skeleton className="h-60 w-full rounded-xl mb-4" />
                                        <Skeleton className="h-6 w-48 mb-2" />
                                        <Skeleton className="h-4 w-32 mb-3" />
                                        <Skeleton className="h-4 w-full mb-2" />
                                        <Skeleton className="h-4 w-3/4 mb-4" />
                                        <div className="flex justify-between">
                                            <Skeleton className="h-6 w-20" />
                                            <Skeleton className="h-6 w-16" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : books.length === 0 ? (
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Books Available</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No books found in the library catalog. Check back later or contact the librarian.
                            </p>
                        </div>
                    ) : filteredBooks.length === 0 ? (
                        <div className="text-center py-12">
                            <Filter className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Books Found</h3>
                            <p className="text-gray-600 max-w-md mx-auto">
                                No books match your current filters. Try adjusting your search criteria.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {paginatedBooks.map((book) => (
                                        <BookCard key={book.id} book={book} />
                                    ))}
                                </div>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="border-t border-gray-200 px-6 py-4">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-600">
                                            Page {currentPage} of {totalPages}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                                className={`p-2 rounded-lg border transition-all duration-200 ${currentPage === 1
                                                    ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                                    : "text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400"
                                                    }`}
                                            >
                                                <ChevronLeft className="w-4 h-4" />
                                            </button>

                                            <div className="flex items-center gap-1">
                                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                    let pageNum;
                                                    if (totalPages <= 5) {
                                                        pageNum = i + 1;
                                                    } else if (currentPage <= 3) {
                                                        pageNum = i + 1;
                                                    } else if (currentPage >= totalPages - 2) {
                                                        pageNum = totalPages - 4 + i;
                                                    } else {
                                                        pageNum = currentPage - 2 + i;
                                                    }

                                                    return (
                                                        <button
                                                            key={pageNum}
                                                            onClick={() => setCurrentPage(pageNum)}
                                                            className={`w-8 h-8 rounded-lg text-sm font-medium transition-all duration-200 ${currentPage === pageNum
                                                                ? "bg-indigo-600 text-white border border-indigo-600"
                                                                : "text-gray-600 border border-gray-300 hover:bg-gray-100"
                                                                }`}
                                                        >
                                                            {pageNum}
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            <button
                                                disabled={currentPage === totalPages}
                                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                                className={`p-2 rounded-lg border transition-all duration-200 ${currentPage === totalPages
                                                    ? "text-gray-400 border-gray-300 cursor-not-allowed"
                                                    : "text-gray-600 border-gray-300 hover:bg-gray-100 hover:border-gray-400"
                                                    }`}
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}