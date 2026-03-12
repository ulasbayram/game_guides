'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function togglePinGame(gameSlug, isCurrentlyPinned) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in to pin games.' }
  }

  if (isCurrentlyPinned) {
    const { error } = await supabase
      .from('pinned_games')
      .delete()
      .match({ user_id: user.id, game_slug: gameSlug })
      
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase
      .from('pinned_games')
      .insert({ user_id: user.id, game_slug: gameSlug })
      
    if (error) return { error: error.message }
  }

  revalidatePath(`/games/${gameSlug}`)
  revalidatePath(`/dashboard`)
  
  return { success: true }
}

export async function submitCommunityGuide(gameSlug, title, sections) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in to submit a guide.' }
  }

  if (!title.trim()) {
    return { error: 'Guide title cannot be empty.' }
  }

  if (!sections || sections.length === 0) {
    return { error: 'Guide must have at least one section.' }
  }

  // Generate a flat content string for backward compatibility / search
  const contentFlat = sections.map(s => 
    `## ${s.title}\n${s.steps.map((st, i) => `${i+1}. ${st}`).join('\n')}\n\n${s.content}`
  ).join('\n\n')

  const { data, error } = await supabase
    .from('community_guides')
    .insert({
      game_slug: gameSlug,
      user_id: user.id,
      title: title.trim(),
      content: contentFlat,
      sections: sections,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/games/${gameSlug}`)
  return { success: true, guideId: data.id }
}

export async function toggleChecklistItem(gameSlug, category, itemId, isCompleted) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in to track progress.' }
  }

  if (isCompleted) {
    // Remove
    const { error } = await supabase
      .from('checklist_progress')
      .delete()
      .match({ user_id: user.id, game_slug: gameSlug, category, item_id: itemId })

    if (error) return { error: error.message }
  } else {
    // Add
    const { error } = await supabase
      .from('checklist_progress')
      .insert({ user_id: user.id, game_slug: gameSlug, category, item_id: itemId })

    if (error) return { error: error.message }
  }

  return { success: true }
}
