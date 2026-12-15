import { Router, type NextFunction, type Request, type Response } from "express";
import * as attachmentcontroller from '../controllers/media.controller'
import { uploadImage } from "../middleware/upload.middleware";
import { AppError } from "shared";

const router = Router();

const handleUpload = (req: Request, res: Response, next: NextFunction) => {
    uploadImage(req, res, (err: unknown) => {
        if(!err) {
            return next();
        }

        if(err instanceof AppError) {
            return next(err);
        }

        if(typeof err === 'object' && err !== null && 'code' in err && err.code === 'LIMIT_FILE_SIZE') {
            return next(new AppError(400, 'Image must be 10mb or smaller'))
        }

        return next(new AppError(400, 'Invalid image upload'))
    })
}

// https://localhost:3000/tasks/244/attachments

router.post('/:taskId/attachments', handleUpload, attachmentcontroller.uploadAttachment);
router.get('/:taskId/attachments', attachmentcontroller.listAttachments)

export default router;
