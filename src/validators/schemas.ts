import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  displayName: z.string().trim().min(2, 'Display name is required').max(50, 'Max 50 characters'),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(24, 'Max 24 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Use letters, numbers, and underscores only'),
});

export const postSchema = z.object({
  text: z.string().trim().min(1, 'Write something before posting').max(500, 'Max 500 characters'),
  categoryTags: z.array(z.string()).default([]),
  language: z.string().default('en'),
  communityId: z.string().optional(),
  replyToPostId: z.string().optional(),
  quotedPostId: z.string().optional(),
});

export const profileEditSchema = z.object({
  displayName: z.string().trim().min(2, 'Display name is required').max(50),
  bio: z.string().max(240, 'Bio must be 240 characters or fewer'),
  location: z.string().max(60).optional(),
  website: z
    .string()
    .trim()
    .refine((val) => !val || val.startsWith('https://') || val.startsWith('http://'), {
      message: 'Website must start with http:// or https://',
    })
    .optional(),
});

export const verificationAppSchema = z.object({
  requestedType: z.enum(['individual', 'organization', 'government', 'bot', 'parody']),
  fullNameOrOrg: z.string().trim().min(2, 'Name or organisation is required').max(80),
  category: z.string().trim().min(2, 'Category is required'),
  referenceUrl: z.string().trim().optional(),
  statement: z.string().trim().min(15, 'Explain how your identity or account purpose can be confirmed').max(500),
});

export const reportSchema = z.object({
  reason: z.enum([
    'harassment',
    'hate_speech',
    'spam',
    'impersonation',
    'scams',
    'threats',
    'misleading_information',
    'sensitive_content',
    'other',
  ]),
  details: z.string().trim().min(10, 'Provide at least 10 characters of context').max(600),
});

export const appealSchema = z.object({
  reportId: z.string().min(1, 'Select a decision to appeal'),
  explanation: z.string().trim().min(15, 'Explain why this decision should be reconsidered').max(600),
  supportingInfo: z.string().max(400).optional(),
});

export const contextSubmissionSchema = z.object({
  classification: z.enum(['supported_fact', 'opinion', 'disputed', 'unverified']),
  summary: z.string().trim().min(15, 'Provide clear context (at least 15 characters)').max(500),
  sourceLabel: z.string().trim().optional(),
  sourceUrl: z
    .string()
    .trim()
    .refine((v) => !v || v.startsWith('https://') || v.startsWith('http://'), {
      message: 'Source link must start with https:// or http://',
    })
    .optional(),
});

export const communityCreateSchema = z.object({
  name: z.string().trim().min(3, 'Community name must be at least 3 characters').max(50),
  description: z.string().trim().min(10, 'Describe what this community is about').max(300),
  category: z.string().min(1),
  privacy: z.enum(['public', 'restricted', 'private']),
  guidelinesText: z.string().trim().min(10, 'Add at least one guideline'),
});

export const xApiFeedResponseSchema = z.object({
  source: z.literal('live_x'),
  posts: z.array(
    z.object({
      externalPostId: z.string(),
      text: z.string(),
      createdAt: z.string(),
      externalUrl: z.string(),
      author: z.object({
        externalUserId: z.string(),
        username: z.string(),
        displayName: z.string(),
        avatarUrl: z.string().optional(),
      }),
      metrics: z
        .object({
          likeCount: z.number().optional(),
          replyCount: z.number().optional(),
          repostCount: z.number().optional(),
        })
        .optional(),
    })
  ),
  nextToken: z.string().nullable().optional(),
  usage: z.object({
    estimatedCostUsd: z.number(),
    requestsUsedToday: z.number(),
    dailyRequestLimit: z.number(),
    remainingBudgetUsd: z.number(),
  }),
});
