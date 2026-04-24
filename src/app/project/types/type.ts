import z from 'zod'

export const ProjectRegisterSchema = z.object({
    projectName: z.string().min(3).max(30).trim().toLowerCase(),
    description: z.string().trim().toLowerCase().max(100).optional(),
    domain: z.string().trim().toLowerCase(),
    redirectUrl: z.string().trim().toLowerCase().regex(/^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/[^\s]*)?$/)
});

export type IProject = z.infer<typeof ProjectRegisterSchema>

