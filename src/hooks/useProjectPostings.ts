import { useCallback, useMemo } from 'react'
import {
  createProject as createProjectInStore,
  deleteProject as deleteProjectInStore,
  updateProject as updateProjectInStore,
  useProjectsStore,
  type ProjectDraft,
} from '@/store/projectsStore'

export type { ProjectDraft }

export function useProjectPostings(creatorId: string | undefined) {
  const allProjects = useProjectsStore()

  const projects = useMemo(() => (creatorId ? allProjects.filter((p) => p.creatorId === creatorId) : []), [allProjects, creatorId])

  const createProject = useCallback((draft: ProjectDraft, files?: File[]) => createProjectInStore(draft, files), [])
  const updateProject = useCallback(
    (id: string, patch: Partial<ProjectDraft>, files?: File[], removeAttachmentNames?: string[]) =>
      updateProjectInStore(id, patch, files, removeAttachmentNames),
    [],
  )
  const deleteProject = useCallback(deleteProjectInStore, [])

  return { projects, createProject, updateProject, deleteProject }
}
