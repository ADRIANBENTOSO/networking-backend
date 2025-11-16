import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';

import { User } from '../models/User';
import { Role } from '../models/Role';
import { CreateUserRequest } from '../types';

const router = express.Router();

/** Utilidad segura para convertir un string a Date */
function toDate(input?: string): Date {
  if (!input || typeof input !== 'string') return new Date(0);

  const parts = input.split('/');
  if (parts.length !== 3) return new Date(0);

  const [dayStr, monthStr, yearStr] = parts;

  const day = Number(dayStr);
  const month = Number(monthStr);
  const year = Number(yearStr);

  // Validaciones extra
  if (isNaN(day) || isNaN(month) || isNaN(year)) return new Date(0);

  return new Date(year, month - 1, day);
}


/** GET ALL USERS */
router.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await User.find({ isActive: true }).populate('role');
    res.json(users);
  } catch (err) {
    next(err);
  }
});

/** GET USER BY ID */
router.get('/:id', async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).send('Error: ID parameter missing.');
      return;
    }

    const user = await User.findById(id).populate('role');
    if (!user) {
      res.status(404).send('User not found');
      return;
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
});

/** CREATE USER */
router.post('/', async (req: Request<{}, {}, CreateUserRequest>, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, role, firstName, lastName, phone, governmentId, bornDate } = req.body;

    if (!email || !password || !role || !firstName || !lastName) {
      res.status(400).send('Missing required fields');
      return;
    }

    const roleFound = await Role.findOne({ name: role });
    if (!roleFound) {
      res.status(404).send('Role not found');
      return;
    }

    const encryptedPass = await bcrypt.hash(password, 10);

    const createdUser = await User.create({
      email,
      password: encryptedPass,
      role: roleFound._id.toString(),
      firstName,
      lastName,
      phone,
      governmentId,
      bornDate: bornDate ? toDate(bornDate.toString()) : new Date(0),
      isActive: true
    });

    res.json(createdUser);
  } catch (err) {
    next(err);
  }
});

/** UPDATE USER */
router.put('/:id', async (req: Request<{ id: string }, {}, Partial<CreateUserRequest>>, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).send('ID missing');
      return;
    }

    const userToUpdate = await User.findById(id);
    if (!userToUpdate) {
      res.status(404).send('User not found');
      return;
    }

    if (req.body.role) {
      const newRole = await Role.findOne({ name: req.body.role });
      if (!newRole) {
        res.status(400).send('Invalid role');
        return;
      }
      req.body.role = newRole._id.toString();
    }

    if (req.body.password) {
      req.body.password = await bcrypt.hash(req.body.password, 10);
    }

    if (req.body.bornDate) {
      req.body.bornDate = toDate(req.body.bornDate.toString()) as any;
    }

    await userToUpdate.updateOne(req.body);

    res.json({ message: 'User updated successfully' });
  } catch (err) {
    next(err);
  }
});

/** DELETE USER */
router.delete('/:id', async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    if (!id) {
      res.status(400).send('ID missing');
      return;
    }

    const user = await User.findById(id);
    if (!user) {
      res.status(404).send('User not found');
      return;
    }

    await User.deleteOne({ _id: user._id });

    res.json({ message: `User deleted: ${id}` });
  } catch (err) {
    next(err);
  }
});

export default router;
