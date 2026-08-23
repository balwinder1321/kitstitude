import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { randomBytes } from 'crypto';
import prisma from '../lib/prisma.js';
import { config } from '../config/index.js';
import { authenticate, requireStudent } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = Router();

// ============================================
// FILE UPLOAD CONFIG
// ============================================
const uploadDir = path.resolve(config.uploadDir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    // Generate safe filename - NEVER use original filename
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${randomBytes(16).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = [...config.allowedImageTypes, ...config.allowedResumeTypes];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, `File type ${file.mimetype} is not allowed.`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.maxFileSizeMb * 1024 * 1024 },
});

// ============================================
// VALIDATION
// ============================================
const profileUpdateSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Valid 10-digit Indian phone number required').optional(),
  githubUrl: z.string().url().optional().or(z.literal('')),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
  description: z.string().max(500).optional(),
  skills: z.array(z.string()).optional(),
});

// ============================================
// GET /api/v1/profile
// ============================================
router.get('/', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await prisma.studentProfile.findUnique({
      where: { userId: req.user!.id },
    });

    if (!profile) {
      throw new ApiError(404, 'Profile not found.');
    }

    res.json({
      profile: {
        ...profile,
        skills: profile.skills ? JSON.parse(profile.skills) : [],
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// PUT /api/v1/profile
// ============================================
router.put('/', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = profileUpdateSchema.parse(req.body);

    const profile = await prisma.studentProfile.update({
      where: { userId: req.user!.id },
      data: {
        ...(data.fullName !== undefined && { fullName: data.fullName }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.githubUrl !== undefined && { githubUrl: data.githubUrl || null }),
        ...(data.linkedinUrl !== undefined && { linkedinUrl: data.linkedinUrl || null }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.skills !== undefined && { skills: JSON.stringify(data.skills) }),
      },
    });

    // Recalculate profile completion
    const completion = calculateProfileCompletion(profile);
    await prisma.studentProfile.update({
      where: { id: profile.id },
      data: { profileCompletion: completion },
    });

    res.json({
      message: 'Profile updated successfully.',
      profile: {
        ...profile,
        profileCompletion: completion,
        skills: profile.skills ? JSON.parse(profile.skills) : [],
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ApiError(400, error.errors[0].message));
      return;
    }
    next(error);
  }
});

// ============================================
// POST /api/v1/profile/photo
// ============================================
router.post('/photo', authenticate, requireStudent, upload.single('photo'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new ApiError(400, 'No photo file uploaded.');
    }

    // Validate MIME type server-side
    if (!config.allowedImageTypes.includes(req.file.mimetype)) {
      // Remove uploaded file
      fs.unlinkSync(req.file.path);
      throw new ApiError(400, 'Only JPEG, PNG, and WebP images are allowed.');
    }

    // Delete old photo if exists
    const existingProfile = await prisma.studentProfile.findUnique({
      where: { userId: req.user!.id },
    });

    if (existingProfile?.photoPath) {
      const filename = path.basename(existingProfile.photoPath);
      const oldPath = path.join(uploadDir, filename);
      if (fs.existsSync(oldPath)) {
        try { fs.unlinkSync(oldPath); } catch { /* ignore */ }
      }
    }

    const photoPath = `/uploads/${req.file.filename}`;
    const profile = await prisma.studentProfile.update({
      where: { userId: req.user!.id },
      data: { photoPath },
    });

    const completion = calculateProfileCompletion(profile);
    await prisma.studentProfile.update({
      where: { id: profile.id },
      data: { profileCompletion: completion },
    });

    res.json({
      message: 'Profile photo uploaded successfully.',
      photoPath,
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/profile/resume
// ============================================
router.post('/resume', authenticate, requireStudent, upload.single('resume'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      throw new ApiError(400, 'No resume file uploaded.');
    }

    if (!config.allowedResumeTypes.includes(req.file.mimetype)) {
      fs.unlinkSync(req.file.path);
      throw new ApiError(400, 'Only PDF files are allowed for resume upload.');
    }

    // Delete old resume if exists
    const existingProfile = await prisma.studentProfile.findUnique({
      where: { userId: req.user!.id },
    });

    if (existingProfile?.resumePath) {
      const filename = path.basename(existingProfile.resumePath);
      const oldPath = path.join(uploadDir, filename);
      if (fs.existsSync(oldPath)) {
        try { fs.unlinkSync(oldPath); } catch { /* ignore */ }
      }
    }

    const resumePath = `/uploads/${req.file.filename}`;
    const profile = await prisma.studentProfile.update({
      where: { userId: req.user!.id },
      data: { resumePath },
    });

    const completion = calculateProfileCompletion(profile);
    await prisma.studentProfile.update({
      where: { id: profile.id },
      data: { profileCompletion: completion },
    });

    res.json({
      message: 'Resume uploaded successfully.',
      resumePath,
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// HELPER: Calculate profile completion
// ============================================
function calculateProfileCompletion(profile: any): number {
  const fields = [
    profile.fullName,
    profile.phone,
    profile.branch,
    profile.year,
    profile.githubUrl,
    profile.linkedinUrl,
    profile.description,
    profile.skills,
    profile.resumePath,
    profile.photoPath,
  ];

  const filled = fields.filter((f) => f !== null && f !== undefined && f !== '' && f !== '[]').length;
  return Math.round((filled / fields.length) * 100);
}

export default router;
