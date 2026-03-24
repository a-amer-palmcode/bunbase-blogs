export interface Post {
  [key: string]: unknown;
  id?: string;
  _id?: string;
  _created_at: string;
  title: string;
  slug: string;
  content: string;
  image_url?: string;
  tags?: string[];
  author_id: string;
  author_name?: string;
  author_email?: string;
  liked_by: string[];
  comments_count: number;
}

export interface Comment {
  [key: string]: unknown;
  id?: string;
  _id?: string;
  _created_at: string;
  post_id: string;
  parent_comment_id?: string;
  author_id: string;
  author_name?: string;
  author_email?: string;
  body: string;
}
