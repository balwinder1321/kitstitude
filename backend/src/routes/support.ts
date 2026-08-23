import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { randomBytes } from 'crypto';
import prisma from '../lib/prisma.js';
import { authenticate, requireStudent } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = Router();

const createTicketSchema = z.object({
  category: z.enum(['LOGIN', 'ATTENDANCE', 'SCANNER', 'ASSESSMENT', 'PROFILE', 'TECHNICAL']),
  subject: z.string().min(5, 'Subject must be at least 5 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
});

const messageSchema = z.object({
  message: z.string().min(1).max(2000),
});

// ============================================
// POST /api/v1/support/tickets
// ============================================
router.post('/tickets', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createTicketSchema.parse(req.body);

    const ticketNumber = `KITS-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;

    const ticket = await prisma.supportTicket.create({
      data: {
        userId: req.user!.id,
        ticketNumber,
        category: data.category,
        subject: data.subject,
        description: data.description,
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: req.user!.id,
        title: 'Support Ticket Created',
        message: `Your ticket ${ticketNumber} has been created. We will respond shortly.`,
        type: 'SUPPORT',
      },
    });

    res.status(201).json({
      message: 'Support ticket created successfully.',
      ticket: {
        id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        status: ticket.status,
        createdAt: ticket.createdAt,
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
// GET /api/v1/support/tickets
// ============================================
router.get('/tickets', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tickets = await prisma.supportTicket.findMany({
      where: { userId: req.user!.id }, // IDOR protection
      orderBy: { createdAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    res.json({ tickets });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/support/tickets/:id
// ============================================
router.get('/tickets/:id', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ticketId = req.params.id as string;
    const ticket = await prisma.supportTicket.findFirst({
      where: {
        id: ticketId,
        userId: req.user!.id, // IDOR protection
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!ticket) {
      throw new ApiError(404, 'Ticket not found.');
    }

    res.json({ ticket });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/support/tickets/:id/messages
// ============================================
router.post('/tickets/:id/messages', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ticketId = req.params.id as string;
    const { message } = messageSchema.parse(req.body);

    // Verify ticket belongs to user
    const ticket = await prisma.supportTicket.findFirst({
      where: {
        id: ticketId,
        userId: req.user!.id,
      },
    });

    if (!ticket) {
      throw new ApiError(404, 'Ticket not found.');
    }

    if (ticket.status === 'CLOSED') {
      throw new ApiError(400, 'This ticket is closed. Please create a new ticket.');
    }

    const msg = await prisma.supportMessage.create({
      data: {
        ticketId: ticket.id,
        senderId: req.user!.id,
        message,
        isAdminReply: false,
      },
    });

    res.status(201).json({ message: msg });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ApiError(400, error.errors[0].message));
      return;
    }
    next(error);
  }
});

export default router;
