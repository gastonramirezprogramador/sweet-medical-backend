const notFoundMiddleware = (req, res, _next) => {
    return res.status(404).json({
        error: "La ruta solicitada no existe"
    })
}

module.exports = notFoundMiddleware