import { executionProfiles } from "@/lib/mock-data"

export interface Profile {
  id: string
  name: string
  description: string
  owner: string
  environments: string[]
  gpiLevel: string
  lastRun: string
  lastRunStatus: "Success" | "Failed"
  isActive: boolean
  visibility: string
  wildcardConfig?: string
  filterSet?: string
  rules?: string[]
}

// Simple in-memory store that persists across component re-mounts
let profilesData: Profile[] = [...(executionProfiles as Profile[])]

export const profilesStore = {
  getProfiles: (): Profile[] => profilesData,
  
  setProfiles: (profiles: Profile[]) => {
    profilesData = profiles
  },
  
  addProfile: (profile: Profile) => {
    profilesData = [profile, ...profilesData]
  },
  
  updateProfile: (id: string, updates: Partial<Profile>) => {
    profilesData = profilesData.map(p => 
      p.id === id ? { ...p, ...updates } : p
    )
  },
  
  deleteProfile: (id: string) => {
    profilesData = profilesData.filter(p => p.id !== id)
  },
  
  toggleActive: (id: string) => {
    profilesData = profilesData.map(p => 
      p.id === id ? { ...p, isActive: !p.isActive } : p
    )
  },
}
