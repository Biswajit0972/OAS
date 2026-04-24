import type {Request, Response} from  'express';

export default function health(req: Request, res: Response) {
    return res.status(200).json({health: true})
}