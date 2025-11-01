// src/controllers/auth.controller.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models');
const serverConfig = require('../config/server.config');

/**
 * Registrar nuevo usuario
 */
const register = async (req, res, next) => {
    try {
        const { name, email, password, role = 'user' } = req.body;

        // Validar campos requeridos
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Nombre, email y contraseña son requeridos'
            });
        }

        // Verificar si el usuario ya existe
        const existingUser = await db.User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'El email ya está registrado'
            });
        }

        // Hash de la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear usuario
        const user = await db.User.create({
            name,
            email,
            password: hashedPassword,
            role,
            isActive: true,
            isEmailVerified: false
        });

        // Generar token JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            serverConfig.jwt.secret,
            { expiresIn: serverConfig.jwt.expiresIn }
        );

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente',
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isEmailVerified: user.isEmailVerified
                },
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Iniciar sesión
 */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validar campos
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email y contraseña son requeridos'
            });
        }

        // Buscar usuario
        const user = await db.User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        // Verificar contraseña
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        // Verificar si el usuario está activo
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Usuario inactivo. Contacta al administrador.'
            });
        }

        // Generar token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            serverConfig.jwt.secret,
            { expiresIn: serverConfig.jwt.expiresIn }
        );

        res.status(200).json({
            success: true,
            message: 'Inicio de sesión exitoso',
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isEmailVerified: user.isEmailVerified
                },
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Recuperar contraseña
 */
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email es requerido'
            });
        }

        const user = await db.User.findOne({ where: { email } });
        if (!user) {
            // Por seguridad, no revelar si el email existe
            return res.status(200).json({
                success: true,
                message: 'Si el email existe, recibirás instrucciones para recuperar tu contraseña'
            });
        }

        // TODO: Generar token de recuperación y enviar email
        // Por ahora solo respuesta de éxito

        res.status(200).json({
            success: true,
            message: 'Si el email existe, recibirás instrucciones para recuperar tu contraseña'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Restablecer contraseña
 */
const resetPassword = async (req, res, next) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Token y nueva contraseña son requeridos'
            });
        }

        // TODO: Verificar token y actualizar contraseña
        
        res.status(200).json({
            success: true,
            message: 'Contraseña restablecida exitosamente'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Obtener perfil del usuario
 */
const getProfile = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            data: {
                user: req.user
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Actualizar perfil
 */
const updateProfile = async (req, res, next) => {
    try {
        const { name, phone } = req.body;
        
        const updatedUser = await req.user.update({
            name: name || req.user.name,
            phone: phone || req.user.phone
        });

        res.status(200).json({
            success: true,
            message: 'Perfil actualizado exitosamente',
            data: {
                user: updatedUser
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    forgotPassword,
    resetPassword,
    getProfile,
    updateProfile
};
