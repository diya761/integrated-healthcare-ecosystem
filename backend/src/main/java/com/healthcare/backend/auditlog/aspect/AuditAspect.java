package com.healthcare.backend.auditlog.aspect;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;
import org.springframework.stereotype.Component;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.auditlog.service.AuditLogService;

@Aspect
@Component
public class AuditAspect {

    private AuditLogService auditLogService;
    private ExpressionParser expressionParser = new SpelExpressionParser();

    public AuditAspect(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @AfterReturning(pointcut = "@annotation(auditable)", returning = "result")
    public void audit(
            JoinPoint joinPoint,
            Auditable auditable,
            Object result) {

        if (!auditable.entityId().isBlank() && auditable.entityId() != null
                && !auditable.entityId().isEmpty()) {
            String entityId = resolveEntityId(
                    auditable.entityId(),
                    joinPoint);

            auditLogService.createAuditLog(
                    auditable.action(),
                    auditable.entityType(),
                    entityId);
        } else {
            auditLogService.createAuditLog(
                    auditable.action(),
                    auditable.entityType(),
                    auditable.entityId());
        }

    }

    private String resolveEntityId(String expression, JoinPoint joinPoint) {

        MethodSignature methodSignature = (MethodSignature) joinPoint.getSignature();

        String[] parameterNames = methodSignature.getParameterNames();

        StandardEvaluationContext context = new StandardEvaluationContext();

        Object[] args = joinPoint.getArgs();

        for (int i = 0; i < parameterNames.length; i++) {
            context.setVariable(parameterNames[i], args[i]);
        }

        return expressionParser.parseExpression(expression)
                .getValue(context, String.class);
    }
}
