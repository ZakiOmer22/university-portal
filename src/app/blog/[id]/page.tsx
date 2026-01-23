"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  FiCalendar, 
  FiUser, 
  FiTag, 
  FiClock,
  FiEye,
  FiShare2,
  FiHeart,
  FiMessageSquare,
  FiBookmark,
  FiArrowLeft,
  FiFacebook,
  FiTwitter,
  FiLinkedin,
  FiCopy
} from "react-icons/fi";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";

// Blog post type (same as above)
interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: {
    name: string;
    role: string;
    avatar: string;
    bio: string;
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

// Mock blog post data (extended with content)
const blogPosts: Record<string, BlogPost> = {
  "1": {
    id: "1",
    title: "The Future of AI in Education: Transforming Learning Experiences",
    excerpt: "Explore how artificial intelligence is revolutionizing the way we learn and teach in modern classrooms.",
    content: `
      <h2>Introduction to AI in Education</h2>
      <p>Artificial Intelligence is no longer just a buzzword in tech circles—it's actively transforming educational landscapes worldwide. From personalized learning paths to automated grading systems, AI is revolutionizing how students learn and how educators teach.</p>
      
      <h2>Personalized Learning Experiences</h2>
      <p>One of the most significant impacts of AI in education is the ability to create personalized learning experiences. AI algorithms can analyze a student's learning patterns, strengths, and weaknesses to tailor educational content specifically for their needs.</p>
      
      <h2>Intelligent Tutoring Systems</h2>
      <p>AI-powered tutoring systems can provide students with immediate feedback and guidance, available 24/7. These systems can answer questions, provide explanations, and even detect when a student is struggling with a particular concept.</p>
      
      <h2>Automated Administrative Tasks</h2>
      <p>Educators spend considerable time on administrative tasks like grading and attendance tracking. AI systems can automate these processes, freeing up teachers to focus on what matters most: teaching and mentoring students.</p>
      
      <h2>Ethical Considerations</h2>
      <p>While AI offers tremendous potential, it's crucial to address ethical concerns around data privacy, algorithmic bias, and the human element in education. Responsible implementation is key to ensuring AI serves as a tool for empowerment rather than exclusion.</p>
      
      <h2>The Future Outlook</h2>
      <p>As AI technology continues to evolve, we can expect even more sophisticated applications in education. From virtual reality classrooms to AI-driven career guidance, the future of education is intelligent, personalized, and accessible.</p>
    `,
    author: {
      name: "Dr. Sarah Johnson",
      role: "Professor of Computer Science",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
      bio: "Dr. Johnson has been researching AI applications in education for over 15 years. She leads the AI Education Lab at our university and has published numerous papers on the subject."
    },
    date: "January 15, 2024",
    readTime: "8 min read",
    category: "Technology",
    tags: ["AI", "Education", "Innovation", "Learning", "Technology", "Future"],
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200",
    views: 2450,
    likes: 128,
    featured: true
  },
  // Add more posts as needed...
};

// Related posts
const relatedPosts = [
  {
    id: "2",
    title: "Digital Literacy: Essential Skills for Students",
    category: "Education",
    date: "Jan 10, 2024",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400"
  },
  {
    id: "3",
    title: "Virtual Reality in Classroom Settings",
    category: "Technology",
    date: "Jan 8, 2024",
    readTime: "7 min",
    image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w-400"
  },
  {
    id: "4",
    title: "The Role of Teachers in Digital Transformation",
    category: "Education",
    date: "Jan 5, 2024",
    readTime: "9 min",
    image: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=400"
  }
];

export default function BlogPostPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;
  
  const [post, setPost] = useState<BlogPost | null>(null);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([
    {
      id: 1,
      user: "John Doe",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
      text: "Great article! The points about personalized learning really resonate with my teaching experience.",
      date: "2 days ago",
      likes: 12
    },
    {
      id: 2,
      user: "Maria Garcia",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
      text: "I appreciate the balanced perspective on ethical considerations. Too often, AI discussions focus only on the positives.",
      date: "1 day ago",
      likes: 8
    }
  ]);

  useEffect(() => {
    if (blogPosts[postId]) {
      setPost(blogPosts[postId]);
      // Increment views (in a real app, this would be an API call)
      blogPosts[postId].views++;
    } else {
      router.push("/blog");
    }
  }, [postId, router]);

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading article...</p>
        </div>
      </div>
    );
  }

  const handleLike = () => {
    if (liked) {
      post.likes--;
    } else {
      post.likes++;
    }
    setLiked(!liked);
  };

  const handleSave = () => {
    setSaved(!saved);
    toast.success(saved ? "Removed from saved articles" : "Article saved for later");
  };

  const handleShare = (platform: string) => {
    const url = window.location.href;
    const title = post.title;
    
    switch (platform) {
      case "facebook":
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
        break;
      case "twitter":
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
        break;
      case "linkedin":
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
        break;
      case "copy":
        navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard!");
        break;
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      const newComment = {
        id: comments.length + 1,
        user: "You",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=You",
        text: comment,
        date: "Just now",
        likes: 0
      };
      setComments([newComment, ...comments]);
      setComment("");
      toast.success("Comment posted!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50/30">
      {/* Navigation */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="container mx-auto px-4 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push("/blog")}
              className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
            >
              <FiArrowLeft />
              <span>Back to Blog</span>
            </button>
            <div className="flex items-center gap-4">
              <button
                onClick={handleSave}
                className={`p-2 rounded-lg ${saved ? 'text-indigo-600 bg-indigo-50' : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-50'}`}
              >
                <FiBookmark className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleShare("copy")}
                className="p-2 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-gray-50"
              >
                <FiShare2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 lg:px-8 py-8">
        {/* Article Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
            <Link
              href={`/blog/category/${post.category.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-")}`}
              className="px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full font-semibold hover:bg-indigo-200 transition-colors"
            >
              {post.category}
            </Link>
            <span className="flex items-center gap-1">
              <FiCalendar /> {post.date}
            </span>
            <span className="flex items-center gap-1">
              <FiClock /> {post.readTime}
            </span>
            <span className="flex items-center gap-1">
              <FiEye /> {post.views.toLocaleString()} views
            </span>
          </div>
          
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            {post.title}
          </h1>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                {post.author.avatar ? (
                  <Image
                    src={post.author.avatar}
                    alt={post.author.name}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-white font-bold text-lg">
                    {post.author.name.charAt(0)}
                  </span>
                )}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{post.author.name}</p>
                <p className="text-gray-500">{post.author.role}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  liked
                    ? 'text-red-600 bg-red-50'
                    : 'text-gray-600 hover:text-red-600 hover:bg-gray-50'
                }`}
              >
                <FiHeart className={liked ? 'fill-current' : ''} />
                <span>{post.likes}</span>
              </button>
            </div>
          </div>
        </motion.header>

        {/* Featured Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8"
        >
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="lg:w-2/3">
            {/* Article Content */}
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="prose prose-lg max-w-none bg-white rounded-2xl shadow-lg p-6 lg:p-8 mb-8"
            >
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
            </motion.article>

            {/* Tags */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl shadow-lg p-6 mb-8"
            >
              <div className="flex items-center gap-2 mb-4">
                <FiTag className="text-gray-400" />
                <h3 className="font-semibold text-gray-900">Tags</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {post.tags.map(tag => (
                  <Link
                    key={tag}
                    href={`/blog?search=${tag}`}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors duration-200 text-sm font-medium"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Author Bio */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl shadow-lg p-6 mb-8"
            >
              <div className="flex items-start gap-6">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  {post.author.avatar ? (
                    <Image
                      src={post.author.avatar}
                      alt={post.author.name}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-bold text-2xl">
                      {post.author.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">About the Author</h3>
                  <p className="text-gray-600 mb-3">{post.author.bio}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="font-semibold">{post.author.name}</span>
                    <span>•</span>
                    <span>{post.author.role}</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Share Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-2xl shadow-lg p-6 mb-8"
            >
              <h3 className="font-semibold text-gray-900 mb-4">Share this article</h3>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleShare("facebook")}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  <FiFacebook />
                  <span>Facebook</span>
                </button>
                <button
                  onClick={() => handleShare("twitter")}
                  className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg transition-colors"
                >
                  <FiTwitter />
                  <span>Twitter</span>
                </button>
                <button
                  onClick={() => handleShare("linkedin")}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg transition-colors"
                >
                  <FiLinkedin />
                  <span>LinkedIn</span>
                </button>
                <button
                  onClick={() => handleShare("copy")}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors"
                >
                  <FiCopy />
                  <span>Copy Link</span>
                </button>
              </div>
            </motion.div>

            {/* Comments */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center gap-2 mb-6">
                <FiMessageSquare className="text-gray-400" />
                <h3 className="font-semibold text-gray-900">Comments ({comments.length})</h3>
              </div>

              {/* Comment Form */}
              <form onSubmit={handleCommentSubmit} className="mb-8">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none mb-3 resize-none"
                  rows={4}
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!comment.trim()}
                    className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Post Comment
                  </button>
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-6">
                {comments.map(comment => (
                  <div key={comment.id} className="border-b border-gray-100 pb-6 last:border-b-0 last:pb-0">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-semibold">
                        {comment.avatar ? (
                          <Image
                            src={comment.avatar}
                            alt={comment.user}
                            width={40}
                            height={40}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          comment.user.charAt(0)
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-semibold text-gray-900">{comment.user}</p>
                            <p className="text-xs text-gray-500">{comment.date}</p>
                          </div>
                          <button className="text-gray-400 hover:text-red-500 transition-colors">
                            <FiHeart className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-gray-700">{comment.text}</p>
                        {comment.likes > 0 && (
                          <p className="text-xs text-gray-500 mt-2">
                            {comment.likes} like{comment.likes !== 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-1/3">
            <div className="sticky top-24 space-y-8">
              {/* Related Articles */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Related Articles</h3>
                <div className="space-y-4">
                  {relatedPosts.map(relatedPost => (
                    <Link
                      key={relatedPost.id}
                      href={`/blog/${relatedPost.id}`}
                      className="block group"
                    >
                      <div className="flex gap-4">
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={relatedPost.image}
                            alt={relatedPost.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-indigo-600 mb-1 block">
                            {relatedPost.category}
                          </span>
                          <h4 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
                            {relatedPost.title}
                          </h4>
                          <div className="text-xs text-gray-500 mt-1">
                            {relatedPost.date} • {relatedPost.readTime}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Newsletter */}
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg p-6 text-white">
                <h3 className="text-lg font-bold mb-3">Stay Updated</h3>
                <p className="text-white/80 mb-4">
                  Get notified about new articles and research from our university.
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
              </div>

              {/* Categories */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Browse Categories</h3>
                <div className="space-y-2">
                  {["Technology", "Education", "Research", "Campus Life", "Career Tips"].map(cat => (
                    <Link
                      key={cat}
                      href={`/blog/category/${cat.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-")}`}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-medium text-gray-700">{cat}</span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                        {cat === "Technology" ? "8" :
                         cat === "Education" ? "6" :
                         cat === "Research" ? "5" :
                         cat === "Campus Life" ? "7" : "4"}
                      </span>
                    </Link>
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