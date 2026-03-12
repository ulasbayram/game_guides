import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getGameBySlug } from '@/lib/mdx'
import { notFound } from 'next/navigation'
import CommunityGuideEditor from '@/components/CommunityGuideEditor'

export default async function NewCommunityGuidePage({ params }) {
  const resolvedParams = await params
  const game = getGameBySlug(resolvedParams.gameSlug)

  if (!game) {
    notFound()
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return <CommunityGuideEditor gameSlug={game.slug} gameTitle={game.title} />
}
