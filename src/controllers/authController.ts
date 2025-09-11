// src/controllers/authController.ts
import { Request, Response } from 'express';
import User from '../models/User';
import { Rol } from '../models/Rol'; // <- Importación corregida
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    // Aquí, en lugar de usar .populate('rol'), necesitas una forma de obtener los permisos
    // del rol del usuario.
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Contraseña incorrecta' });

    // Ahora busca el rol por su nombre para obtener los permisos
    const rol = await Rol.findOne({ nombre: user.rol });
    const permisos = rol?.permisos || [];

    const token = jwt.sign({ userId: user._id, rol: user.rol }, process.env.JWT_SECRET || 'secreto', { expiresIn: '1h' });

    res.json({ token, permisos });
  } catch (err) {
    res.status(500).json({ message: 'Error al iniciar sesión' });
  }
};