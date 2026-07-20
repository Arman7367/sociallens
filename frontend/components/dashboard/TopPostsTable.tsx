import { Post } from "@/types";
import { formatNumber, formatDate } from "@/lib/utils";
import { ExternalLink, Heart, MessageCircle, Eye } from "lucide-react";

interface Props {
  posts: Post[];
  platform: string;
}

export default function TopPostsTable({ posts, platform }: Props) {
  if (!posts.length) {
    return <p className="text-sm text-gray-600 py-6 text-center">No posts found</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/[0.04]">
            <th className="text-left py-3 px-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-1/2">Post</th>
            <th className="text-right py-3 px-3 text-xs font-medium text-gray-500"><Heart className="w-3.5 h-3.5 inline" /></th>
            <th className="text-right py-3 px-3 text-xs font-medium text-gray-500"><MessageCircle className="w-3.5 h-3.5 inline" /></th>
            <th className="text-right py-3 px-3 text-xs font-medium text-gray-500"><Eye className="w-3.5 h-3.5 inline" /></th>
            <th className="py-3 px-3"></th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors group">
              <td className="py-3.5 px-3">
                <p className="font-medium text-gray-300 truncate max-w-[200px] group-hover:text-white transition-colors">
                  {post.caption || "(no caption)"}
                </p>
                <p className="text-xs text-gray-600 mt-0.5">{formatDate(post.timestamp)}</p>
              </td>
              <td className="py-3.5 px-3 text-right text-gray-400">{formatNumber(post.like_count)}</td>
              <td className="py-3.5 px-3 text-right text-gray-400">{formatNumber(post.comments_count)}</td>
              <td className="py-3.5 px-3 text-right text-gray-400">{formatNumber(post.reach)}</td>
              <td className="py-3.5 px-3 text-right">
                {post.permalink && (
                  <a href={post.permalink} target="_blank" rel="noopener noreferrer"
                    className="text-gray-600 hover:text-neon-purple transition-colors">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
