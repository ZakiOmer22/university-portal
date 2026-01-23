"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiCalendar, FiUser, FiTag, FiArrowRight, FiArrowLeft } from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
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
}

// Mock data (same as main blog page)
const blogPosts: BlogPost[] = [
  {
    id: "1",
    title: "The Future of AI in Education: Transforming Learning Experiences",
    excerpt: "Explore how artificial intelligence is revolutionizing the way we learn and teach in modern classrooms.",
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
    views: 2450
  },
  // Add more posts...
];

const categoryNames: Record<string, string> = {
  "technology": "Technology",
  "education": "Education",
  "research": "Research",
  "campus-life": "Campus Life",
  "career-tips": "Career Tips",
  "health-wellness": "Health & Wellness"
};

const categoryDescriptions: Record<string, string> = {
  "technology": "Explore the latest technological advancements, innovations, and digital transformations shaping education and research.",
  "education": "Insights into modern teaching methodologies, educational reforms, and learning strategies for the 21st century.",
  "research": "Groundbreaking research findings, scientific discoveries, and academic studies from our university community.",
  "campus-life": "Student experiences, campus events, facilities, and the vibrant community life at our university.",
  "career-tips": "Career guidance, professional development advice, and industry insights for students and graduates.",
  "health-wellness": "Resources and information supporting physical, mental, and emotional well-being of our campus community."
};

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const categorySlug = params.category as string;
  
  const [categoryPosts, setCategoryPosts] = useState<BlogPost[]>([]);
  const [categoryName, setCategoryName] = useState("");

  useEffect(() => {
    if (categoryNames[categorySlug]) {
      setCategoryName(categoryNames[categorySlug]);
      const filtered = blogPosts.filter(post => 
        post.category.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-") === categorySlug
      );
      setCategoryPosts(filtered);
    } else {
      router.push("/blog");
    }
  }, [categorySlug, router]);

  if (!categoryName) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading category...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50/30">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-700 py-16 lg:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-black/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:40px_40px]"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition-colors"
            >
              <FiArrowLeft />
              <span>Back to All Articles</span>
            </Link>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white"
            >
              <h1 className="text-3xl lg:text-5xl font-bold mb-4">
                {categoryName}
              </h1>
              <p className="text-xl text-white/90 mb-6">
                {categoryDescriptions[categorySlug]}
              </p>
              <div className="flex items-center gap-4">
                <div className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full">
                  <span className="font-semibold">
                    {categoryPosts.length} {categoryPosts.length === 1 ? 'Article' : 'Articles'}
                  </span>
                </div>
                <span className="text-white/80">
                  Explore the latest in {categoryName.toLowerCase()}
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-4 lg:px-8 py-12">
        {categoryPosts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-6">
              <FiTag className="w-20 h-20 mx-auto opacity-50" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-600 mb-3">
              No articles found in this category
            </h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              We&apos;re constantly adding new content. Check back soon or explore other categories.
            </p>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Browse All Articles
              <FiArrowRight />
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryPosts.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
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
                      <FiUser /> {post.author.name}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                    <Link 
                      href={`/blog/${post.id}`}
                      className="hover:text-indigo-600 transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {post.tags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      {post.readTime} • {post.views.toLocaleString()} views
                    </div>
                    <Link
                      href={`/blog/${post.id}`}
                      className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
                    >
                      Read
                      <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Other Categories */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Explore Other Categories
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(categoryNames).map(([slug, name]) => {
              if (slug === categorySlug) return null;
              return (
                <Link
                  key={slug}
                  href={`/blog/category/${slug}`}
                  className="bg-gradient-to-br from-slate-100 to-blue-50 rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-200/50"
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {categoryDescriptions[slug]}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-indigo-600 font-semibold">
                      Browse Articles
                    </span>
                    <FiArrowRight className="text-indigo-600" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}