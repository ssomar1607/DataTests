# DataTest - Usage Examples

This document provides real-world examples of how to use DataTest for database consistency checking.

## Table of Contents
1. [Basic Tests](#basic-tests)
2. [Scheduled Tests](#scheduled-tests)
3. [Tests with Triggers](#tests-with-triggers)
4. [Advanced Examples](#advanced-examples)

## Basic Tests

### Example 1: Check for Duplicate Emails

**Use Case**: Ensure no duplicate email addresses exist in users table

**Test Configuration:**
- Name: "Check Duplicate Emails"
- SQL Query:
```sql
SELECT email, COUNT(*) as count
FROM users
GROUP BY email
HAVING COUNT(*) > 1
```
- Condition: `no_rows` (expect 0 duplicates)
- Schedule: Daily at 2 AM

**Trigger on Failure:**
```json
{
  "type": "email",
  "config": {
    "to": "admin@company.com",
    "subject": "ALERT: Duplicate emails found",
    "body": "Found {row_count} duplicate email(s) in the users table. Please investigate."
  }
}
```

### Example 2: Verify Daily Records

**Use Case**: Ensure data is being inserted daily

**Test Configuration:**
- Name: "Daily Transaction Check"
- SQL Query:
```sql
SELECT COUNT(*) FROM transactions
WHERE DATE(created_at) = CURRENT_DATE
```
- Condition: `row_count_gt` with value `50`
- Schedule: Every day at 11 PM

**Trigger on Failure:**
```json
{
  "type": "email",
  "config": {
    "to": "ops-team@company.com",
    "subject": "Low Transaction Volume Alert",
    "body": "Only {row_count} transactions recorded today. Expected >50."
  }
}
```

### Example 3: Check for Orphaned Records

**Use Case**: Find orders without associated customers

**Test Configuration:**
- Name: "Orphaned Orders Check"
- SQL Query:
```sql
SELECT o.id, o.customer_id
FROM orders o
LEFT JOIN customers c ON o.customer_id = c.id
WHERE c.id IS NULL
```
- Condition: `no_rows`
- Schedule: Weekly on Monday at 8 AM

## Scheduled Tests

### Example 4: Hourly System Health Check

**Use Case**: Verify system is responding correctly every hour

**Schedule Configuration:**
```json
{
  "days": [0, 1, 2, 3, 4, 5, 6],
  "hours": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
  "frequency_minutes": null
}
```

**Or simpler with frequency:**
```json
{
  "frequency_minutes": 60
}
```

**SQL Query:**
```sql
SELECT 'HEALTHY' as status
FROM system_status
WHERE last_heartbeat > NOW() - INTERVAL '5 minutes'
```
- Condition: `value_equals` with value `HEALTHY`

### Example 5: Business Hours Only Check

**Use Case**: Check processing queue only during business hours

**Schedule Configuration:**
```json
{
  "days": [0, 1, 2, 3, 4],
  "hours": [9, 10, 11, 12, 13, 14, 15, 16, 17],
  "frequency_minutes": null
}
```

**SQL Query:**
```sql
SELECT COUNT(*) FROM processing_queue
WHERE status = 'pending' AND created_at < NOW() - INTERVAL '1 hour'
```
- Condition: `row_count_lt` with value `10`

## Tests with Triggers

### Example 6: Auto-Fix with SQL Trigger

**Use Case**: Automatically clean up stale sessions

**SQL Query:**
```sql
SELECT COUNT(*) FROM user_sessions
WHERE last_activity < NOW() - INTERVAL '7 days'
```
- Condition: `row_count_gt` with value `0`

**Trigger on Success (found stale sessions):**
```json
{
  "type": "sql_query",
  "config": {
    "query": "DELETE FROM user_sessions WHERE last_activity < NOW() - INTERVAL '7 days'"
  }
}
```

**Also notify via email:**
```json
{
  "type": "email",
  "config": {
    "to": "admin@company.com",
    "subject": "Cleaned up stale sessions",
    "body": "Removed {row_count} stale sessions from the database."
  }
}
```

### Example 7: Webhook Integration

**Use Case**: Notify external monitoring system

**SQL Query:**
```sql
SELECT COUNT(*) FROM critical_errors
WHERE created_at > NOW() - INTERVAL '1 hour'
```
- Condition: `row_count_gt` with value `5`

**Trigger on Success:**
```json
{
  "type": "webhook",
  "config": {
    "url": "https://monitoring.company.com/api/alerts",
    "method": "POST"
  }
}
```

## Advanced Examples

### Example 8: Data Quality Score

**Use Case**: Calculate and monitor data quality score

**SQL Query:**
```sql
SELECT
  ROUND(
    100 * (
      1 - (
        SUM(CASE WHEN email IS NULL OR email = '' THEN 1 ELSE 0 END) +
        SUM(CASE WHEN phone IS NULL OR phone = '' THEN 1 ELSE 0 END)
      ) / (COUNT(*) * 2.0)
    ), 2
  ) as quality_score
FROM customers
WHERE created_at > NOW() - INTERVAL '24 hours'
```
- Condition: `value_equals` with check if score >= 95

**Multiple Triggers:**

On Failure (score < 95):
```json
[
  {
    "type": "email",
    "config": {
      "to": "data-team@company.com",
      "subject": "Data Quality Alert",
      "body": "Data quality score dropped below 95%. Current score: see execution results."
    }
  },
  {
    "type": "webhook",
    "config": {
      "url": "https://slack.com/api/webhook/YOUR_WEBHOOK",
      "method": "POST"
    }
  }
]
```

### Example 9: Cross-Database Consistency

**Use Case**: Ensure data is synced between systems

**SQL Query:**
```sql
SELECT COUNT(*) FROM (
  SELECT user_id FROM orders
  WHERE created_at > NOW() - INTERVAL '1 day'
  EXCEPT
  SELECT id FROM users
) as missing_users
```
- Condition: `row_count_eq` with value `0`

### Example 10: Performance Monitoring

**Use Case**: Monitor slow queries

**SQL Query:**
```sql
SELECT COUNT(*) FROM pg_stat_statements
WHERE mean_exec_time > 1000
AND calls > 100
```
- Condition: `row_count_lt` with value `5`
- Schedule: Every 30 minutes

**Trigger on Failure:**
```json
{
  "type": "email",
  "config": {
    "to": "dba-team@company.com",
    "subject": "Performance Alert: Slow Queries Detected",
    "body": "Found {row_count} slow queries (>1s avg, >100 calls). Please investigate."
  }
}
```

### Example 11: Business Rule Validation

**Use Case**: Ensure business rules are followed

**SQL Query:**
```sql
SELECT o.id, o.total_amount, o.discount
FROM orders o
WHERE o.discount > o.total_amount * 0.5
AND o.created_at > NOW() - INTERVAL '1 hour'
```
- Condition: `no_rows` (discounts should never exceed 50%)

### Example 12: Referential Integrity Check

**Use Case**: Verify foreign key relationships (when not enforced by DB)

**SQL Query:**
```sql
SELECT 'product_orders' as table_name, COUNT(*) as orphaned_count
FROM order_items oi
LEFT JOIN products p ON oi.product_id = p.id
WHERE p.id IS NULL
UNION ALL
SELECT 'customer_orders', COUNT(*)
FROM orders o
LEFT JOIN customers c ON o.customer_id = c.id
WHERE c.id IS NULL
```
- Condition: Custom check that sum of counts = 0

## Testing Strategies

### Strategy 1: Staged Testing

1. **Create test** with basic query
2. **Test manually** using "Execute Test" button
3. **Review results** in execution history
4. **Add triggers** once confident
5. **Enable scheduling** for automation

### Strategy 2: Alert Fatigue Prevention

- Use appropriate condition thresholds
- Schedule checks at reasonable intervals
- Use different notification channels for different severity
- Implement escalation (webhook → email → SMS)

### Strategy 3: Comprehensive Coverage

Create test suites covering:
- Data quality (completeness, accuracy)
- Business rules
- Performance metrics
- Security checks (unusual patterns)
- Operational health

## Common Condition Types

| Condition Type | Use Case | Example Value |
|---------------|----------|---------------|
| `no_rows` | Expect no results (errors, violations) | N/A |
| `has_rows` | Expect some results | N/A |
| `row_count_gt` | Minimum threshold | `100` |
| `row_count_lt` | Maximum threshold | `10` |
| `row_count_eq` | Exact count | `1` |
| `value_equals` | Exact value match | `OK` |
| `value_contains` | Partial match | `SUCCESS` |

## API Usage Examples

### Create Test via API

```bash
curl -X POST "http://localhost:8000/api/tests/" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Daily Health Check",
    "description": "Verify system health daily",
    "sql_query": "SELECT '\''OK'\'' as status",
    "condition_type": "value_equals",
    "condition_value": "OK",
    "schedule_enabled": true,
    "schedule_config": {
      "days": [0, 1, 2, 3, 4, 5, 6],
      "hours": [9],
      "frequency_minutes": null
    },
    "trigger_on_failure": [
      {
        "type": "email",
        "config": {
          "to": "admin@example.com",
          "subject": "Health Check Failed",
          "body": "Daily health check failed"
        }
      }
    ]
  }'
```

### Execute Test via API

```bash
curl -X POST "http://localhost:8000/api/tests/1/execute" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Test Results

```bash
curl -X GET "http://localhost:8000/api/tests/1/executions?limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Tips and Best Practices

1. **Start Simple**: Begin with basic queries and add complexity gradually
2. **Test Queries**: Verify SQL queries in your database client first
3. **Limit Result Sets**: Add LIMIT clause for large result sets
4. **Use Indexes**: Ensure queries run efficiently
5. **Schedule Wisely**: Don't over-schedule expensive queries
6. **Monitor Performance**: Check execution times in results
7. **Document Tests**: Use clear names and descriptions
8. **Version Control**: Keep test configurations in documentation
9. **Regular Review**: Periodically review and update tests
10. **Archive Old Tests**: Keep the system clean

## Troubleshooting

**Test Always Fails:**
- Check SQL syntax
- Verify table/column names
- Check condition type and value
- Review execution error messages

**Email Not Sending:**
- Verify SMTP configuration in .env
- Check email addresses
- Review backend logs

**Schedule Not Running:**
- Ensure test is approved
- Verify schedule_enabled is true
- Check backend scheduler logs
- Validate schedule configuration

## Next Steps

- Explore the Dashboard for KPI visualization
- Set up email notifications
- Create your first test
- Monitor execution results
- Build a comprehensive test suite for your database
