import { NextResponse } from 'next/server'
import { isRequestAuthenticated } from '@/lib/admin-auth'
import { createRowHandler } from '@/lib/admin-crud'
import { getBlogPosts } from '@/lib/cms-server'

export async function GET(request: Request) {
  if (!isRequestAuthenticated(request)) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  try {
    return NextResponse.json(await getBlogPosts())
  } catch (error) {
    console.error('GET blog_posts:', error)
    return NextResponse.json({ error: 'Échec du chargement' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  return createRowHandler('blog_posts', request)
}
