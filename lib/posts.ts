import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import html from 'remark-html'

const postsDirectory = path.join(process.cwd(), 'content/blog')

export interface Post {
  slug: string
  title: string
  category: string
  publishedAt: string
  author?: string
  image?: string
  excerpt?: string
  tags?: string[]
  content: string
}

export function getAllPosts(): Post[] {
  const fileNames = fs.readdirSync(postsDirectory)

  const allPosts = fileNames.map((fileName) => {
    const slug = fileName.replace(/\.md$/, '')

    const fullPath = path.join(postsDirectory, fileName)

    const fileContents = fs.readFileSync(fullPath, 'utf8')

    const { data, content } = matter(fileContents)

    return {
      slug,
      ...(data as Omit<Post, 'slug' | 'content'>),
      content,
    }
  })

  return allPosts.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() -
      new Date(a.publishedAt).getTime()
  )
}

export async function getPostBySlug(
  slug: string
): Promise<Post | null> {
  const fullPath = path.join(postsDirectory, `${slug}.md`)

  if (!fs.existsSync(fullPath)) {
    return null
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8')

  const { data, content } = matter(fileContents)

  const processedContent = await remark()
    .use(html, { sanitize: false })
    .process(content)

  return {
    slug,
    ...(data as Omit<Post, 'slug' | 'content'>),
    content: processedContent.toString(),
  }
}

export function getAllCategories(): string[] {
  return [...new Set(getAllPosts().map((p) => p.category))]
}

export function getPostsByCategory(category?: string): Post[] {
  if (!category) return getAllPosts()

  return getAllPosts().filter(
    (post) => post.category === category
  )
}