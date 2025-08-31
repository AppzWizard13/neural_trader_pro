# models.py
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.contrib.postgres.fields import ArrayField
import json


class TradingSession(models.Model):
    """Main trading session data"""
    
    SESSION_CHOICES = [
        ('London', 'London'),
        ('New York', 'New York'),
        ('Overlap', 'Overlap'),
    ]
    
    MARKET_BIAS_CHOICES = [
        ('Risk-On', 'Risk-On'),
        ('Risk-Off', 'Risk-Off'),
        ('Neutral', 'Neutral'),
    ]
    
    timestamp = models.DateTimeField()
    session = models.CharField(max_length=20, choices=SESSION_CHOICES)
    market_bias = models.CharField(max_length=20, choices=MARKET_BIAS_CHOICES)
    session_summary = models.TextField(blank=True, null=True)
    risk_warning = models.TextField(blank=True, null=True)
    
    # Unique constraint to avoid duplicates
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['timestamp', 'session'], 
                name='unique_session_timestamp'
            )
        ]
        ordering = ['-timestamp']
    
    def __str__(self):
        return f"{self.session} - {self.timestamp}"


class CurrencyPair(models.Model):
    """Currency pairs configuration - allows easy addition of new pairs"""
    
    symbol = models.CharField(max_length=10, unique=True)  # e.g., EURUSD, XAUUSD
    name = models.CharField(max_length=50)  # e.g., Euro/US Dollar
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.symbol


class TradingSignal(models.Model):
    """Individual trading signals for each currency pair"""
    
    DIRECTION_CHOICES = [
        ('BUY', 'BUY'),
        ('SELL', 'SELL'),
        ('WAIT', 'WAIT'),
    ]
    
    SETUP_GRADE_CHOICES = [
        ('A+', 'A+'),
        ('A', 'A'),
        ('A-', 'A-'),
        ('B+', 'B+'),
        ('B', 'B'),
        ('B-', 'B-'),
        ('C', 'C'),
    ]
    
    NEWS_IMPACT_CHOICES = [
        ('Low', 'Low'),
        ('Medium', 'Medium'),
        ('High', 'High'),
    ]
    
    KILL_ZONE_CHOICES = [
        ('London_Open', 'London Open'),
        ('NY_Open', 'NY Open'),
        ('Overlap', 'Overlap'),
    ]
    
    session = models.ForeignKey(TradingSession, on_delete=models.CASCADE, related_name='signals')
    currency_pair = models.ForeignKey(CurrencyPair, on_delete=models.CASCADE)
    
    # Signal data
    direction = models.CharField(max_length=10, choices=DIRECTION_CHOICES)
    confidence = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    setup_grade = models.CharField(max_length=5, choices=SETUP_GRADE_CHOICES)
    entry_zone = models.CharField(max_length=50)  # e.g., "1.0850-1.0865"
    stop_loss = models.CharField(max_length=20)
    tp1 = models.CharField(max_length=20)
    tp2 = models.CharField(max_length=20, blank=True, null=True)
    risk_reward = models.CharField(max_length=20)  # e.g., "1:3.5"
    expected_pips = models.IntegerField(blank=True, null=True)
    expected_points = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    probability = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    news_impact = models.CharField(max_length=10, choices=NEWS_IMPACT_CHOICES)
    kill_zone = models.CharField(max_length=20, choices=KILL_ZONE_CHOICES)
    
    # JSON fields for complex data
    key_levels = models.JSONField(default=list)  # Store array of key levels
    confluence = models.JSONField(default=list)  # Store array of confluence factors
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['session', 'currency_pair'], 
                name='unique_signal_per_session_pair'
            )
        ]
        ordering = ['-session__timestamp', 'currency_pair__symbol']
    
    def __str__(self):
        return f"{self.currency_pair.symbol} - {self.direction} - {self.session.timestamp}"
