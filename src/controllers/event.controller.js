// src/controllers/event.controller.js
const db = require('../models');
const { Op } = require('sequelize');

/**
 * Obtener todos los eventos con filtros y paginación
 */
const getAllEvents = async (req, res, next) => {
    try {
        const { 
            page = 1, 
            limit = 10, 
            categoryId, 
            search,
            status = 'published',
            startDate,
            endDate
        } = req.query;

        const offset = (page - 1) * limit;
        const where = {};

        // Filtros
        if (categoryId) where.categoryId = categoryId;
        if (status) where.status = status;
        if (search) {
            where[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }
        if (startDate) {
            where.startDate = { [Op.gte]: new Date(startDate) };
        }
        if (endDate) {
            where.endDate = { [Op.lte]: new Date(endDate) };
        }

        const { count, rows: events } = await db.Event.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            include: [
                {
                    model: db.Category,
                    as: 'category',
                    attributes: ['id', 'name', 'slug', 'color']
                },
                {
                    model: db.User,
                    as: 'creator',
                    attributes: ['id', 'name', 'email']
                }
            ],
            order: [['startDate', 'ASC']]
        });

        res.status(200).json({
            success: true,
            data: {
                events,
                pagination: {
                    total: count,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(count / limit)
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Obtener evento por ID
 */
const getEventById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const event = await db.Event.findByPk(id, {
            include: [
                {
                    model: db.Category,
                    as: 'category',
                    attributes: ['id', 'name', 'slug', 'color', 'icon']
                },
                {
                    model: db.User,
                    as: 'creator',
                    attributes: ['id', 'name', 'email']
                },
                {
                    model: db.EventRegistration,
                    as: 'registrations',
                    attributes: ['id', 'attendeeName', 'attendeeEmail', 'isConfirmed']
                }
            ]
        });

        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Evento no encontrado'
            });
        }

        res.status(200).json({
            success: true,
            data: { event }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Crear nuevo evento
 */
const createEvent = async (req, res, next) => {
    try {
        const eventData = {
            ...req.body,
            createdBy: req.user.id
        };

        const event = await db.Event.create(eventData);

        res.status(201).json({
            success: true,
            message: 'Evento creado exitosamente',
            data: { event }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Actualizar evento
 */
const updateEvent = async (req, res, next) => {
    try {
        const { id } = req.params;

        const event = await db.Event.findByPk(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Evento no encontrado'
            });
        }

        // Verificar permisos
        if (event.createdBy !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para editar este evento'
            });
        }

        await event.update(req.body);

        res.status(200).json({
            success: true,
            message: 'Evento actualizado exitosamente',
            data: { event }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Eliminar evento
 */
const deleteEvent = async (req, res, next) => {
    try {
        const { id } = req.params;

        const event = await db.Event.findByPk(id);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Evento no encontrado'
            });
        }

        // Verificar permisos
        if (event.createdBy !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para eliminar este evento'
            });
        }

        await event.destroy();

        res.status(200).json({
            success: true,
            message: 'Evento eliminado exitosamente'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent
};
