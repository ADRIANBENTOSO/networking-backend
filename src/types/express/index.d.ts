import { UserDocument } from "../../models/User"; // 🔥 luego ajustaremos este import

declare global {
  namespace Express {
    interface Request {
      user?: any; // ✅ versión temporal hasta que creemos el modelo User
    }
  }
}


declare global {
  namespace Express {
    interface Request {
      user?: {
        _id: string;
        role: string;
        email: string;
      };
    }
  }
}
