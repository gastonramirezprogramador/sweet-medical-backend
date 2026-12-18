class HealthController {
    getSystemStatus = (req, res) => {
        return res.status(200).json({
            status: 'ok',
            message: 'Sweet Medical API is running smoothly'
        });
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

module.exports = HealthController;

