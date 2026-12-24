import { Router } from 'express';
import multer from 'multer';
import * as reportController from '../controllers/reportController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import {
  commentParamSchema,
  createCommentSchema,
  createReportSchema,
  flagCommentSchema,
  listReportsSchema,
  nearbyReportsSchema,
  reportIdParamSchema,
  trackReportSchema,
  updateCommentSchema,
  updateReportSchema,
} from '../validators/reportValidator.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.get('/', optionalAuthenticate, validate(listReportsSchema), reportController.listReports);
router.get('/nearby', validate(nearbyReportsSchema), reportController.getNearbyReports);
router.get(
  '/track/:code',
  optionalAuthenticate,
  validate(trackReportSchema),
  reportController.getReportByTrackingCode
);
router.get(
  '/:id',
  optionalAuthenticate,
  validate(reportIdParamSchema),
  reportController.getReportById
);

router.post(
  '/',
  authenticate,
  upload.single('photo'),
  validate(createReportSchema),
  reportController.createReport
);
router.patch('/:id', authenticate, validate(updateReportSchema), reportController.updateOwnReport);

router.post(
  '/:id/confirm',
  authenticate,
  validate(reportIdParamSchema),
  reportController.confirmReport
);
router.delete(
  '/:id/confirm',
  authenticate,
  validate(reportIdParamSchema),
  reportController.unconfirmReport
);
router.get('/:id/comments', validate(reportIdParamSchema), reportController.listComments);
router.post(
  '/:id/comments',
  authenticate,
  validate(createCommentSchema),
  reportController.addComment
);
router.patch(
  '/:id/comments/:commentId',
  authenticate,
  validate(updateCommentSchema),
  reportController.updateComment
);
router.delete(
  '/:id/comments/:commentId',
  authenticate,
  validate(commentParamSchema),
  reportController.deleteComment
);
router.post(
  '/:id/comments/:commentId/flag',
  authenticate,
  validate(flagCommentSchema),
  reportController.flagComment
);
router.post(
  '/:id/follow',
  authenticate,
  validate(reportIdParamSchema),
  reportController.followReport
);
router.delete(
  '/:id/follow',
  authenticate,
  validate(reportIdParamSchema),
  reportController.unfollowReport
);

export default router;
