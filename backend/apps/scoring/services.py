"""
Scoring service - Ball hisoblash xizmati
"""
from decimal import Decimal
from django.utils import timezone
from .models import ScoringResult, ScoringDetailItem, ScoringCriteria


class ScoringService:
    """Oila uchun scoring hisoblovchi xizmat"""
    
    # Default weights (sozlanadigan)
    WEIGHTS = {
        'income': Decimal('2.0'),
        'housing': Decimal('1.5'),
        'family_size': Decimal('1.0'),
        'disability': Decimal('2.0'),
        'debt': Decimal('1.0'),
        'single_parent': Decimal('1.5'),
        'elderly': Decimal('1.0'),
        'children': Decimal('1.5'),
        'chronic_illness': Decimal('1.0'),
    }
    
    def __init__(self, family, user=None):
        self.family = family
        self.user = user
        self.scores = {}
        self.details = []
    
    def calculate_income_score(self):
        """Daromad bo'yicha ball"""
        income_scores = {
            'none': 10,
            'very_low': 8,
            'low': 5,
            'medium': 2,
            'above_medium': 0,
        }
        score = income_scores.get(self.family.income_level, 0)
        self.scores['income'] = Decimal(score)
        self.details.append({
            'criteria_type': 'income',
            'criteria_name': 'Daromad darajasi',
            'raw_value': self.family.get_income_level_display(),
            'score': Decimal(score)
        })
        return score
    
    def calculate_housing_score(self):
        """Uy sharoiti bo'yicha ball"""
        housing_scores = {
            'homeless': 10,
            'dormitory': 7,
            'relative': 5,
            'rent': 4,
            'other': 3,
            'own': 0,
        }
        base_score = housing_scores.get(self.family.housing_type, 0)
        
        # Uy holati bo'yicha qo'shimcha
        condition_bonus = max(0, 10 - self.family.housing_condition)
        score = min(10, base_score + condition_bonus / 2)
        
        self.scores['housing'] = Decimal(score)
        self.details.append({
            'criteria_type': 'housing',
            'criteria_name': 'Uy sharoiti',
            'raw_value': f"{self.family.get_housing_type_display()}, holat: {self.family.housing_condition}/10",
            'score': Decimal(score)
        })
        return score
    
    def calculate_family_size_score(self):
        """Oila hajmi bo'yicha ball"""
        members = self.family.members_count
        if members >= 8:
            score = 10
        elif members >= 6:
            score = 7
        elif members >= 4:
            score = 4
        else:
            score = 2
        
        self.scores['family_size'] = Decimal(score)
        self.details.append({
            'criteria_type': 'family_size',
            'criteria_name': 'Oila a\'zolari soni',
            'raw_value': str(members),
            'score': Decimal(score)
        })
        return score
    
    def calculate_disability_score(self):
        """Nogironlik bo'yicha ball"""
        disabled = self.family.disabled_count
        if disabled >= 3:
            score = 10
        elif disabled >= 2:
            score = 8
        elif disabled >= 1:
            score = 5
        else:
            score = 0
        
        self.scores['disability'] = Decimal(score)
        self.details.append({
            'criteria_type': 'disability',
            'criteria_name': 'Nogironlar soni',
            'raw_value': str(disabled),
            'score': Decimal(score)
        })
        return score
    
    def calculate_debt_score(self):
        """Qarzorlik bo'yicha ball"""
        if self.family.has_debt:
            if self.family.debt_amount and self.family.debt_amount > 10000000:
                score = 10
            elif self.family.debt_amount and self.family.debt_amount > 5000000:
                score = 7
            else:
                score = 4
        else:
            score = 0
        
        self.scores['debt'] = Decimal(score)
        self.details.append({
            'criteria_type': 'debt',
            'criteria_name': 'Qarzorlik',
            'raw_value': f"{'Ha' if self.family.has_debt else 'Yo\'q'}, {self.family.debt_amount or 0} so'm",
            'score': Decimal(score)
        })
        return score
    
    def calculate_single_parent_score(self):
        """Yagona ota-onalik bo'yicha ball"""
        score = 10 if self.family.is_single_parent else 0
        
        self.scores['single_parent'] = Decimal(score)
        self.details.append({
            'criteria_type': 'single_parent',
            'criteria_name': 'Yagona ota-onalik',
            'raw_value': 'Ha' if self.family.is_single_parent else 'Yo\'q',
            'score': Decimal(score)
        })
        return score
    
    def calculate_elderly_score(self):
        """Keksalar bo'yicha ball"""
        elderly = self.family.elderly_count
        if elderly >= 2:
            score = 8
        elif elderly >= 1:
            score = 5
        else:
            score = 0
        
        self.scores['elderly'] = Decimal(score)
        self.details.append({
            'criteria_type': 'elderly',
            'criteria_name': 'Keksalar soni (60+)',
            'raw_value': str(elderly),
            'score': Decimal(score)
        })
        return score
    
    def calculate_children_score(self):
        """Bolalar bo'yicha ball"""
        children = self.family.children_count
        if children >= 5:
            score = 10
        elif children >= 4:
            score = 8
        elif children >= 3:
            score = 6
        elif children >= 2:
            score = 4
        elif children >= 1:
            score = 2
        else:
            score = 0
        
        self.scores['children'] = Decimal(score)
        self.details.append({
            'criteria_type': 'children',
            'criteria_name': 'Bolalar soni',
            'raw_value': str(children),
            'score': Decimal(score)
        })
        return score
    
    def calculate_chronic_illness_score(self):
        """Surunkali kasallik bo'yicha ball"""
        score = 5 if self.family.has_chronic_illness else 0
        
        self.scores['chronic_illness'] = Decimal(score)
        self.details.append({
            'criteria_type': 'chronic_illness',
            'criteria_name': 'Surunkali kasallik',
            'raw_value': 'Ha' if self.family.has_chronic_illness else 'Yo\'q',
            'score': Decimal(score)
        })
        return score
    
    def calculate_total(self):
        """Umumiy ballni hisoblash"""
        # Barcha ballarni hisoblash
        self.calculate_income_score()
        self.calculate_housing_score()
        self.calculate_family_size_score()
        self.calculate_disability_score()
        self.calculate_debt_score()
        self.calculate_single_parent_score()
        self.calculate_elderly_score()
        self.calculate_children_score()
        self.calculate_chronic_illness_score()
        
        # Vaznli jami
        total = Decimal('0')
        max_possible = Decimal('0')
        
        for key, score in self.scores.items():
            weight = self.WEIGHTS.get(key, Decimal('1.0'))
            total += score * weight
            max_possible += Decimal('10') * weight
        
        return total, max_possible
    
    def calculate_and_save(self):
        """Hisoblab natijani saqlash"""
        total, max_possible = self.calculate_total()
        percentage = (total / max_possible * 100) if max_possible > 0 else 0
        
        # Scoring natijasini yaratish
        result = ScoringResult.objects.create(
            family=self.family,
            income_score=self.scores.get('income', 0),
            housing_score=self.scores.get('housing', 0),
            family_size_score=self.scores.get('family_size', 0),
            disability_score=self.scores.get('disability', 0),
            debt_score=self.scores.get('debt', 0),
            single_parent_score=self.scores.get('single_parent', 0),
            elderly_score=self.scores.get('elderly', 0),
            children_score=self.scores.get('children', 0),
            chronic_illness_score=self.scores.get('chronic_illness', 0),
            total_score=total,
            max_possible_score=max_possible,
            percentage=percentage,
            calculated_by=self.user
        )
        
        # Kategoriyani aniqlash
        result.category = result.calculate_category()
        result.save()
        
        # Tafsilotlarni saqlash
        for detail in self.details:
            weight = self.WEIGHTS.get(detail['criteria_type'], Decimal('1.0'))
            ScoringDetailItem.objects.create(
                scoring_result=result,
                criteria_name=detail['criteria_name'],
                raw_value=detail['raw_value'],
                score=detail['score'],
                weighted_score=detail['score'] * weight
            )
        
        return result
