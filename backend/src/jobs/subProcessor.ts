import cron from 'node-cron';
import { Op } from 'sequelize';
import { Subscription } from '../models/Subscriptions'; 
import { Expense } from '../models/Expenses'; 

cron.schedule('* * * * *', async () => {
    console.log('Running daily subscription processor...');

    try {
        const dueSubscriptions = await Subscription.findAll({
            where: {
                status: 'Active',
                nextRenewalDate: {
                    [Op.lte]: new Date()
                }
            }
        });

        for (const sub of dueSubscriptions) {
            await Expense.create({
                amount: sub.amount,
                name: `${sub.name} (Auto-Renewal)`,
                category: 'Subscription',
                date: sub.nextRenewalDate,
                userEmail: sub.userEmail,
                subId: sub.id
            });
            const nextDate = new Date(sub.nextRenewalDate);
            if (sub.billingCycle === 'weekly') {
                nextDate.setDate(nextDate.getDate() + 7);
            }
            else if (sub.billingCycle === 'biweekly') {
                nextDate.setDate(nextDate.getDate() + 14);
            }
            else if (sub.billingCycle === 'monthly') {
                nextDate.setMonth(nextDate.getMonth() + 1);
            } 
            else if (sub.billingCycle === 'quarterly') {
                nextDate.setMonth(nextDate.getMonth() + 3);
            }
            else if (sub.billingCycle === 'yearly') {
                nextDate.setFullYear(nextDate.getFullYear() + 1);
            }
            sub.nextRenewalDate = nextDate;
            await sub.save(); 
            
            console.log(`Processed subscription: ${sub.name}`);
        }

        console.log('Daily subscription processing complete.');
    } catch (error) {
        console.error('Error processing subscriptions:', error);
    }
});