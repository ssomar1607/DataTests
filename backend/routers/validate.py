from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlparse
from sqlparse import sql, tokens

router = APIRouter(prefix="/validate", tags=["Validation"])


class SQLValidationRequest(BaseModel):
    sql_query: str


class SQLValidationResponse(BaseModel):
    is_valid: bool
    message: str
    formatted_query: str = None
    warnings: list = []


@router.post("/sql", response_model=SQLValidationResponse)
def validate_sql(request: SQLValidationRequest):
    """Validate SQL query syntax"""
    query = request.sql_query.strip()

    if not query:
        return SQLValidationResponse(
            is_valid=False,
            message="SQL query cannot be empty"
        )

    # Check for dangerous operations
    dangerous_keywords = ['DROP', 'DELETE', 'TRUNCATE', 'ALTER', 'CREATE', 'INSERT', 'UPDATE']
    query_upper = query.upper()

    warnings = []
    for keyword in dangerous_keywords:
        if keyword in query_upper:
            warnings.append(f"Warning: Query contains '{keyword}' operation. This might modify data!")

    # Check for SQL keywords - must contain at least one valid SQL keyword
    valid_keywords = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'UNION', 'WITH', 'DROP', 'CREATE',
                     'ALTER', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'GRANT', 'REVOKE']
    has_sql_keyword = any(keyword in query_upper for keyword in valid_keywords)

    if not has_sql_keyword:
        return SQLValidationResponse(
            is_valid=False,
            message="Invalid SQL: Query must contain at least one SQL keyword (SELECT, FROM, WHERE, etc.)"
        )

    # Try to parse the SQL
    try:
        parsed = sqlparse.parse(query)

        if not parsed:
            return SQLValidationResponse(
                is_valid=False,
                message="Could not parse SQL query"
            )

        # Check if it's a SELECT statement
        first_token = None
        for token in parsed[0].tokens:
            if token.ttype is not tokens.Whitespace:
                first_token = token
                break

        is_select = False
        if first_token:
            if hasattr(first_token, 'value'):
                is_select = first_token.value.upper() == 'SELECT'
            elif hasattr(first_token, 'tokens'):
                # Check nested tokens
                for t in first_token.tokens:
                    if t.ttype is tokens.Keyword.DML and t.value.upper() == 'SELECT':
                        is_select = True
                        break

        if not is_select:
            warnings.append("Warning: Query doesn't start with SELECT. Only SELECT queries are recommended for tests.")

        # Format the query
        formatted = sqlparse.format(
            query,
            reindent=True,
            keyword_case='upper',
            indent_width=2
        )

        # Basic syntax checks
        if query.count('(') != query.count(')'):
            return SQLValidationResponse(
                is_valid=False,
                message="Syntax error: Unmatched parentheses"
            )

        if query.count("'") % 2 != 0:
            return SQLValidationResponse(
                is_valid=False,
                message="Syntax error: Unmatched single quotes"
            )

        if query.count('"') % 2 != 0:
            return SQLValidationResponse(
                is_valid=False,
                message="Syntax error: Unmatched double quotes"
            )

        return SQLValidationResponse(
            is_valid=True,
            message="SQL query looks valid",
            formatted_query=formatted,
            warnings=warnings
        )

    except Exception as e:
        return SQLValidationResponse(
            is_valid=False,
            message=f"SQL parsing error: {str(e)}"
        )
