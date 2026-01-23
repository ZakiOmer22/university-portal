"use client";

import { motion } from "framer-motion";
import { FiCalendar, FiUser, FiArrowRight } from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";

interface FeaturedPost {
  id: string;
  title: string;
  excerpt: string;
  author: {
    name: string;
    avatar: string;
  };
  date: string;
  category: string;
  image: string;
}

interface FeaturedPostsProps {
  posts: FeaturedPost[];
}

export default function FeaturedPosts({ posts }: FeaturedPostsProps) {
  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Featured Stories</h2>
        <Link
          href="/blog"
          className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-2"
        >
          View All
          <FiArrowRight />
        </Link>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post, index) => (
          <motion.article
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 group"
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
              
              <Link
                href={`/blog/${post.id}`}
                className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
              >
                Read More
                <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}