import { supabase } from './supabase'

export type AdminAccess = {
  signedIn: boolean
  canManageReports: boolean
  label: string
}

export type AdminCredentials = {
  email: string
  password: string
}

export async function getAdminAccess(): Promise<AdminAccess> {
  if (!supabase) {
    return {
      signedIn: false,
      canManageReports: false,
      label: 'Local mode. Connect Supabase Auth for admin review.',
    }
  }

  const { data: sessionResult, error: sessionError } = await supabase.auth.getSession()

  if (sessionError || !sessionResult.session?.user) {
    return {
      signedIn: false,
      canManageReports: false,
      label: 'Sign in with an admin account to update reports.',
    }
  }

  const { data, error } = await supabase
    .from('admin_profiles')
    .select('user_id')
    .eq('user_id', sessionResult.session.user.id)
    .maybeSingle()

  if (error || !data) {
    return {
      signedIn: true,
      canManageReports: false,
      label: 'Signed in account is not registered as a RainSafe admin.',
    }
  }

  return {
    signedIn: true,
    canManageReports: true,
    label: 'Admin review enabled.',
  }
}

export async function signInAdmin(credentials: AdminCredentials): Promise<AdminAccess> {
  if (!supabase) {
    return {
      signedIn: false,
      canManageReports: false,
      label: 'Connect Supabase before signing in.',
    }
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
  })

  if (error) {
    return {
      signedIn: false,
      canManageReports: false,
      label: error.message,
    }
  }

  return getAdminAccess()
}

export async function signOutAdmin(): Promise<AdminAccess> {
  if (supabase) {
    await supabase.auth.signOut()
  }

  return getAdminAccess()
}
