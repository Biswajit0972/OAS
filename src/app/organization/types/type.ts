import z from 'zod';
import {Types} from 'mongoose';

export const OrganisationSchema = z.object({
    organizationName: z.string().min(4).max(50).trim().toLowerCase(),
    slug: z.string().toLowerCase().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    description: z.string().optional()
});

export type IOrg = z.infer<typeof OrganisationSchema>

export const OrganisationFindSchema = z.object({
    id:  z.string().refine(
        (value) => Types.ObjectId.isValid(value), "InValid ObjectId"
    ).optional(),
    name: z.string().optional(),
})

export type IOrganizationFindType = z.infer<typeof OrganisationFindSchema>