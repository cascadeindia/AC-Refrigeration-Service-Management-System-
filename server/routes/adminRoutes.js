const express = require('express');
const router = express.Router();
const { 
    getRoles, 
    getPages, 
    updateRolePages, 
    changePassword, 
    getCustomers, 
    toggleCustomerStatus, 
    updateCustomer 
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('Admin')); // Only admins can access these routes

router.get('/roles', getRoles);
router.get('/pages', getPages);
router.post('/role-pages', updateRolePages);
router.post('/change-password', changePassword);
router.get('/customers', getCustomers);
router.put('/customers/:id/status', toggleCustomerStatus);
router.put('/customers/:id', updateCustomer);

module.exports = router;
