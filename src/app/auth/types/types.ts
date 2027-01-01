import z from 'zod';

export const registerSchema  = z.object({
  email: z.string().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).trim().toLowerCase(),
  password: z.string().min(8).max(20).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/),
 firstName:z.string().min(4).max(30),
  lastName:z.string().min(2).max(30)
});

export const LoginSchema  = z.object({
  email: z.string().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).trim().toLowerCase(),
  password: z.string().min(8).max(20).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/),
  client_id:z.string().optional()
});



export const organizationSchema = z.object({
  organizationName: z.string().trim().min(1, "Organization name is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  description: z.string().trim().min(1, "Description is required"),
  owner: z.string().min(1, "Owner is required"),
});

export type OrganizationInput = z.infer<typeof organizationSchema>;

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof LoginSchema>

export const OAuthSchema = z.object({
  client_secret: z.string().trim().min(8).max(50),
})

export const forgotPasswordShema  = LoginSchema.omit({
  password: true
});

export type IForgotPassword = z.infer<typeof forgotPasswordShema>;