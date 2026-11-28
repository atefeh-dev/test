import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authApi } from './api'
import { sessionEnded } from './events'
import { pendingStorage, tokenStorage } from './storage'
import type { PendingProfile, User } from './types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(tokenStorage.get())
  const user = ref<User | null>(null)
  const pending = ref<PendingProfile | null>(pendingStorage.read())

  const isAuthenticated = computed(() => token.value !== null)
  const isMaster = computed(() => user.value?.is_master === true)

  function clearPending() {
    pending.value = null
    pendingStorage.clear()
  }

  function startProfileCompletion(next: PendingProfile) {
    pending.value = next
    pendingStorage.write(next)
  }

  function signIn(nextToken: string, nextUser: User) {
    token.value = nextToken
    user.value = nextUser
    tokenStorage.set(nextToken)
    clearPending()
  }

  function setUser(nextUser: User) {
    user.value = nextUser
  }

  function signOut({ remote = true }: { remote?: boolean } = {}) {
    const previous = token.value

    token.value = null
    user.value = null
    tokenStorage.clear()
    clearPending()
    sessionEnded.emit()

    if (remote && previous) void authApi.logout(previous).catch(() => {})
  }

  return {
    token,
    user,
    pending,
    isAuthenticated,
    isMaster,
    startProfileCompletion,
    clearPending,
    signIn,
    setUser,
    signOut,
  }
})
