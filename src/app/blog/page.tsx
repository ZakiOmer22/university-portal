"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  FiCalendar, 
  FiUser, 
  FiTag, 
  FiArrowRight, 
  FiSearch,
  FiClock,
  FiEye,
  FiShare2,
  FiHeart
} from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";

// Blog post type
interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  date: string;
  readTime: string;
  category: string;
  tags: string[];
  image: string;
  views: number;
  likes: number;
  featured: boolean;
}

// Mock blog data
const blogPosts: BlogPost[] = [
  {
    id: "1",
    title: "The Future of AI in Education: Transforming Learning Experiences",
    excerpt: "Explore how artificial intelligence is revolutionizing the way we learn and teach in modern classrooms.",
    content: "Full article content about AI in education...",
    author: {
      name: "Dr. Sarah Johnson",
      role: "Professor of Computer Science",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
    },
    date: "2024-01-15",
    readTime: "8 min read",
    category: "Technology",
    tags: ["AI", "Education", "Innovation", "Learning"],
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800",
    views: 2450,
    likes: 128,
    featured: true
  },
  {
    id: "2",
    title: "Sustainable Campus Initiatives: Our Journey to Carbon Neutrality",
    excerpt: "Learn about our university's commitment to sustainability and the steps we're taking to reduce our carbon footprint.",
    content: "Full article content about sustainability...",
    author: {
      name: "Michael Chen",
      role: "Sustainability Coordinator",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael"
    },
    date: "2024-01-12",
    readTime: "6 min read",
    category: "Campus Life",
    tags: ["Sustainability", "Environment", "Campus", "Green"],
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800",
    views: 1890,
    likes: 95,
    featured: true
  },
  {
    id: "3",
    title: "Mental Health Resources for University Students",
    excerpt: "A comprehensive guide to mental health support services available on campus and online.",
    content: "Full article content about mental health...",
    author: {
      name: "Dr. Lisa Rodriguez",
      role: "Campus Wellness Director",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa"
    },
    date: "2024-01-10",
    readTime: "10 min read",
    category: "Health & Wellness",
    tags: ["Mental Health", "Wellness", "Support", "Students"],
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800",
    views: 3120,
    likes: 210,
    featured: false
  },
  {
    id: "4",
    title: "Latest Research Breakthroughs in Quantum Computing",
    excerpt: "Our physics department's groundbreaking discoveries in quantum computing technology.",
    content: "Full article content about quantum computing...",
    author: {
      name: "Prof. James Wilson",
      role: "Head of Physics Department",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=James"
    },
    date: "2024-01-08",
    readTime: "12 min read",
    category: "Research",
    tags: ["Quantum", "Physics", "Research", "Technology"],
    image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800",
    views: 1780,
    likes: 87,
    featured: false
  },
  {
    id: "5",
    title: "Career Opportunities in Tech: What Employers Really Want",
    excerpt: "Insights from industry leaders on the skills and qualities that make graduates stand out in the tech job market.",
    content: "Full article content about career opportunities...",
    author: {
      name: "Emma Thompson",
      role: "Career Services Advisor",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma"
    },
    date: "2024-01-05",
    readTime: "7 min read",
    category: "Career Tips",
    tags: ["Career", "Tech Jobs", "Skills", "Employment"],
    image: "https://images.unsplash.com/photo-1551836026-d5c2c5af78e4?auto=format&fit=crop&w=800",
    views: 2250,
    likes: 143,
    featured: false
  },
  {
    id: "6",
    title: "Digital Literacy: Essential Skills for the 21st Century Student",
    excerpt: "Why digital literacy matters and how our curriculum is evolving to prepare students for the digital age.",
    content: "Full article content about digital literacy...",
    author: {
      name: "Dr. Robert Kim",
      role: "Dean of Digital Education",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Robert"
    },
    date: "2024-01-03",
    readTime: "9 min read",
    category: "Education",
    tags: ["Digital Literacy", "Skills", "Education", "21st Century"],
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800",
    views: 1950,
    likes: 112,
    featured: false
  }
];

// Categories
const categories = [
  { name: "All", slug: "all", count: 24 },
  { name: "Technology", slug: "technology", count: 8 },
  { name: "Education", slug: "education", count: 6 },
  { name: "Research", slug: "research", count: 5 },
  { name: "Campus Life", slug: "campus-life", count: 7 },
  { name: "Career Tips", slug: "career-tips", count: 4 },
  { name: "Health & Wellness", slug: "health-wellness", count: 3 }
];

// Popular tags
const popularTags = [
  "AI", "Sustainability", "Mental Health", "Quantum", "Career", 
  "Digital Literacy", "Innovation", "Students", "Research", "Campus"
];

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredPosts, setFilteredPosts] = useState(blogPosts);

  // Filter posts based on category and search
  useEffect(() => {
    let filtered = blogPosts;
    
    if (selectedCategory !== "all") {
      filtered = filtered.filter(post => 
        post.category.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-") === selectedCategory
      );
    }
    
    if (searchQuery) {
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    setFilteredPosts(filtered);
  }, [selectedCategory, searchQuery]);

  const featuredPosts = blogPosts.filter(post => post.featured);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50/30">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-black/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:40px_40px]"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-4 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl lg:text-6xl font-bold text-white mb-6"
            >
              University Blog
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-white/90 mb-8"
            >
              Insights, research, and stories from our academic community
            </motion.p>
            
            {/* Search Bar */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="relative max-w-2xl mx-auto"
            >
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  type="text"
                  placeholder="Search articles, topics, or authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="lg:w-2/3">
            {/* Featured Posts */}
            {featuredPosts.length > 0 && (
              <section className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Stories</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {featuredPosts.map((post, index) => (
                    <motion.article
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 bg-indigo-600 text-white text-sm font-semibold rounded-full">
                            {post.category}
                          </span>
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                          <span className="flex items-center gap-1">
                            <FiCalendar /> {post.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <FiClock /> {post.readTime}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-gray-600 mb-4 line-clamp-3">
                          {post.excerpt}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white">
                              {post.author.avatar ? (
                                <Image
                                  src={post.author.avatar}
                                  alt={post.author.name}
                                  width={40}
                                  height={40}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="font-bold">
                                  {post.author.name.charAt(0)}
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{post.author.name}</p>
                              <p className="text-sm text-gray-500">{post.author.role}</p>
                            </div>
                          </div>
                          <Link
                            href={`/blog/${post.id}`}
                            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
                          >
                            Read More
                            <FiArrowRight />
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </section>
            )}

            {/* All Posts */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Latest Articles</h2>
                <div className="text-sm text-gray-500">
                  Showing {filteredPosts.length} of {blogPosts.length} articles
                </div>
              </div>

              {filteredPosts.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <FiSearch className="w-16 h-16 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No articles found</h3>
                  <p className="text-gray-500">
                    Try adjusting your search or filter to find what you&apos;re looking for.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredPosts.map((post, index) => (
                    <motion.article
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
                    >
                      <div className="flex flex-col md:flex-row">
                        <div className="md:w-1/3">
                          <div className="relative h-48 md:h-full">
                            <Image
                              src={post.image}
                              alt={post.title}
                              fill
                              className="object-cover"
                            />
                            <div className="absolute top-4 left-4">
                              <span className="px-3 py-1 bg-indigo-600 text-white text-sm font-semibold rounded-full">
                                {post.category}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="md:w-2/3 p-6">
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                            <span className="flex items-center gap-1">
                              <FiUser /> {post.author.name}
                            </span>
                            <span className="flex items-center gap-1">
                              <FiCalendar /> {post.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <FiClock /> {post.readTime}
                            </span>
                            <span className="flex items-center gap-1">
                              <FiEye /> {post.views.toLocaleString()}
                            </span>
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 mb-3">
                            <Link href={`/blog/${post.id}`} className="hover:text-indigo-600 transition-colors">
                              {post.title}
                            </Link>
                          </h3>
                          
                          <p className="text-gray-600 mb-4 line-clamp-2">
                            {post.excerpt}
                          </p>
                          
                          <div className="flex flex-wrap gap-2 mb-4">
                            {post.tags.slice(0, 3).map(tag => (
                              <span
                                key={tag}
                                className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <button className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors">
                                <FiHeart />
                                <span>{post.likes}</span>
                              </button>
                              <button className="flex items-center gap-2 text-gray-500 hover:text-indigo-500 transition-colors">
                                <FiShare2 />
                                <span>Share</span>
                              </button>
                            </div>
                            <Link
                              href={`/blog/${post.id}`}
                              className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
                            >
                              Read Full Article
                              <FiArrowRight />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:w-1/3">
            <div className="sticky top-24 space-y-8">
              {/* Categories */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Categories</h3>
                <div className="space-y-2">
                  {categories.map(category => (
                    <button
                      key={category.slug}
                      onClick={() => setSelectedCategory(category.slug)}
                      className={`flex items-center justify-between w-full p-3 rounded-lg transition-all duration-200 ${
                        selectedCategory === category.slug
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <span className="font-medium">{category.name}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        selectedCategory === category.slug
                          ? 'bg-indigo-100 text-indigo-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {category.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular Tags */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Popular Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {popularTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => setSearchQuery(tag)}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors duration-200 text-sm font-medium"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Newsletter */}
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
                <h3 className="text-lg font-bold mb-3">Subscribe to Newsletter</h3>
                <p className="text-white/80 mb-4">
                  Get the latest articles, research updates, and campus news directly in your inbox.
                </p>
                <form className="space-y-3">
                  <input
                    type="email"
                    placeholder="Your email address"
                    className="w-full px-4 py-3 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                  />
                  <button
                    type="submit"
                    className="w-full px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors duration-200"
                  >
                    Subscribe
                  </button>
                </form>
                <p className="text-xs text-white/60 mt-3">
                  We respect your privacy. Unsubscribe at any time.
                </p>
              </div>

              {/* Recent Comments */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Comments</h3>
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-semibold">
                          U{i}
                        </div>
                        <div>
                          <p className="text-sm text-gray-700">
                            <span className="font-semibold">User{i}</span> on 
                            <Link href="#" className="text-indigo-600 hover:underline ml-1">
                              Future of AI in Education
                            </Link>
                          </p>
                          <p className="text-xs text-gray-500 mt-1">2 days ago</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}