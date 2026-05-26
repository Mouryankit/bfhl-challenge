const validateRequestBody = (req, res, next) => {
    if(!req.body){
        return res.status(400).json({
            is_success: false,
            error: "Request body is missing."
        });
    }
    if(req.body && typeof req.body === 'object' && Object.keys(req.body).length === 0){
        return res.status(400).json({
            is_success: false,
            error: "Request body is empty."
        });
    }
    next();
}


const validateData = (req, res, next) => {
    // check for data field
    const { data } = req.body;
    if(!data){
        return res.status(400).json({
            is_success: false,
            error: "Data field is missing in the request body."
        });
    }
    
    if(!Array.isArray(data)){
        return res.status(400).json({
            is_success: false,
            error: "Data field should be a valid Array"
        });
    }

    next();
}
module.exports = { validateRequestBody, validateData };
