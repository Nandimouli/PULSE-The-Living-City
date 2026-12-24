import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  adminAnnouncementSchema,
  adminAssignReportSchema,
  adminCitizenRoleSchema,
  adminModerationCommentSchema,
  adminUpdateStatusSchema,
} from '../validators/adminValidator.js';

const router = Router();

router.use(authenticate, authorize('moderator', 'admin'));

router.get('/overview', adminController.getOverview);
router.get('/reports', adminController.listAdminReports);
router.patch(
  '/reports/:id/status',
  validate(adminUpdateStatusSchema),
  adminController.updateReportStatus
);
router.post('/reports/:id/assign', validate(adminAssignReportSchema), adminController.assignReport);
router.get('/departments', adminController.listDepartments);
router.get('/citizens', adminController.listCitizens);
router.patch(
  '/citizens/:id/role',
  authorize('admin'),
  validate(adminCitizenRoleSchema),
  adminController.updateCitizenRole
);
router.get('/moderation', adminController.getModerationQueue);
router.post(
  '/moderation/comments/:commentId',
  validate(adminModerationCommentSchema),
  adminController.moderateComment
);
router.get('/analytics', adminController.getAnalytics);
router.get('/announcements', adminController.listAnnouncements);
router.post(
  '/announcements',
  validate(adminAnnouncementSchema),
  adminController.publishAnnouncement
);
router.get('/audit-logs', adminController.getAuditLogs);

export default router;
