const { z } = require('zod')

const authLoginSchema = z.object({
    username: z.string({ required_error: "El nombre de usuario es obligatorio" }),
    password: z.string({ required_error: "La contraseña es obligatoria" }),
});

const authRefreshSchema = z.object({
    refreshToken: z.string({ required_error: "El token de refresco es obligatorio" }),
});

const forgotPasswordSchema = z.object({
    email: z.string({ required_error: "El email es obligatorio" }).email("El email no es válido"),
});

const resetPasswordSchema = z.object({
    token: z.string({ required_error: "El token es obligatorio" }),
    newPassword: z.string({ required_error: "La nueva contraseña es obligatoria" }).min(6, "La contraseña debe tener al menos 6 caracteres"),
});

module.exports = {
    authLoginSchema,
    authRefreshSchema,
    forgotPasswordSchema,
    resetPasswordSchema
}