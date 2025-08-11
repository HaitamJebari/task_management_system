#!/usr/bin/env python3
"""
Task Management System - Analytics Module
Python script for analyzing task data and generating reports
"""

import json
import os
import sys
from datetime import datetime, timedelta
from collections import defaultdict, Counter
import matplotlib.pyplot as plt
import pandas as pd
from pathlib import Path

class TaskAnalytics:
    def __init__(self, data_file=None):
        if data_file is None:
            # Default path relative to this script
            script_dir = Path(__file__).parent
            self.data_file = script_dir / '../database/tasks.json'
        else:
            self.data_file = Path(data_file)
        
        self.tasks = self.load_tasks()
    
    def load_tasks(self):
        """Load tasks from JSON file"""
        try:
            if self.data_file.exists():
                with open(self.data_file, 'r') as f:
                    return json.load(f)
            else:
                print(f"Data file not found: {self.data_file}")
                return []
        except Exception as e:
            print(f"Error loading tasks: {e}")
            return []
    
    def get_basic_stats(self):
        """Get basic task statistics"""
        if not self.tasks:
            return {
                'total': 0,
                'completed': 0,
                'pending': 0,
                'overdue': 0,
                'completion_rate': 0
            }
        
        total = len(self.tasks)
        completed = sum(1 for task in self.tasks if task.get('completed', False))
        pending = total - completed
        
        # Calculate overdue tasks
        now = datetime.now()
        overdue = 0
        for task in self.tasks:
            if (not task.get('completed', False) and 
                task.get('dueDate') and 
                datetime.fromisoformat(task['dueDate'].replace('Z', '+00:00')) < now):
                overdue += 1
        
        completion_rate = (completed / total * 100) if total > 0 else 0
        
        return {
            'total': total,
            'completed': completed,
            'pending': pending,
            'overdue': overdue,
            'completion_rate': round(completion_rate, 2)
        }
    
    def get_category_distribution(self):
        """Get task distribution by category"""
        categories = Counter(task.get('category', 'other') for task in self.tasks)
        return dict(categories)
    
    def get_priority_distribution(self):
        """Get task distribution by priority"""
        priorities = Counter(task.get('priority', 'medium') for task in self.tasks)
        return dict(priorities)
    
    def get_completion_trends(self, days=30):
        """Get task completion trends over the last N days"""
        if not self.tasks:
            return {}
        
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        # Group tasks by completion date
        daily_completions = defaultdict(int)
        
        for task in self.tasks:
            if task.get('completed', False):
                try:
                    updated_at = datetime.fromisoformat(task['updatedAt'].replace('Z', '+00:00'))
                    if start_date <= updated_at <= end_date:
                        date_key = updated_at.strftime('%Y-%m-%d')
                        daily_completions[date_key] += 1
                except (ValueError, KeyError):
                    continue
        
        return dict(daily_completions)
    
    def get_productivity_insights(self):
        """Generate productivity insights"""
        stats = self.get_basic_stats()
        categories = self.get_category_distribution()
        priorities = self.get_priority_distribution()
        
        insights = []
        
        # Completion rate insight
        if stats['completion_rate'] >= 80:
            insights.append("🎉 Excellent! You have a high task completion rate.")
        elif stats['completion_rate'] >= 60:
            insights.append("👍 Good job! Your task completion rate is above average.")
        else:
            insights.append("📈 Consider focusing on completing existing tasks before adding new ones.")
        
        # Overdue tasks insight
        if stats['overdue'] > 0:
            insights.append(f"⚠️ You have {stats['overdue']} overdue tasks that need attention.")
        else:
            insights.append("✅ Great! No overdue tasks.")
        
        # Category insights
        if categories:
            most_common_category = max(categories, key=categories.get)
            insights.append(f"📊 Most of your tasks are in the '{most_common_category}' category.")
        
        # Priority insights
        if priorities:
            high_priority = priorities.get('high', 0)
            if high_priority > stats['total'] * 0.3:
                insights.append("🔥 You have many high-priority tasks. Consider if they're all truly urgent.")
        
        return insights
    
    def generate_report(self, output_file=None):
        """Generate a comprehensive task report"""
        stats = self.get_basic_stats()
        categories = self.get_category_distribution()
        priorities = self.get_priority_distribution()
        trends = self.get_completion_trends()
        insights = self.get_productivity_insights()
        
        report = f"""
# Task Management Report
Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

## Summary Statistics
- Total Tasks: {stats['total']}
- Completed Tasks: {stats['completed']}
- Pending Tasks: {stats['pending']}
- Overdue Tasks: {stats['overdue']}
- Completion Rate: {stats['completion_rate']}%

## Task Distribution

### By Category:
"""
        for category, count in categories.items():
            percentage = (count / stats['total'] * 100) if stats['total'] > 0 else 0
            report += f"- {category.title()}: {count} ({percentage:.1f}%)\n"
        
        report += "\n### By Priority:\n"
        for priority, count in priorities.items():
            percentage = (count / stats['total'] * 100) if stats['total'] > 0 else 0
            report += f"- {priority.title()}: {count} ({percentage:.1f}%)\n"
        
        report += "\n## Productivity Insights\n"
        for insight in insights:
            report += f"- {insight}\n"
        
        if trends:
            report += f"\n## Recent Activity (Last 30 days)\n"
            report += f"- Total completions: {sum(trends.values())}\n"
            report += f"- Most productive day: {max(trends, key=trends.get)} ({trends[max(trends, key=trends.get)]} tasks)\n"
        
        if output_file:
            with open(output_file, 'w') as f:
                f.write(report)
            print(f"Report saved to: {output_file}")
        else:
            print(report)
        
        return report
    
    def create_visualizations(self, output_dir=None):
        """Create data visualizations"""
        if not self.tasks:
            print("No tasks to visualize")
            return
        
        if output_dir is None:
            output_dir = Path(__file__).parent / '../reports'
        else:
            output_dir = Path(output_dir)
        
        output_dir.mkdir(exist_ok=True)
        
        # Set up the plotting style
        plt.style.use('default')
        fig, ((ax1, ax2), (ax3, ax4)) = plt.subplots(2, 2, figsize=(15, 10))
        fig.suptitle('Task Management Dashboard', fontsize=16, fontweight='bold')
        
        # 1. Completion Status Pie Chart
        stats = self.get_basic_stats()
        if stats['total'] > 0:
            labels = ['Completed', 'Pending', 'Overdue']
            sizes = [stats['completed'], stats['pending'] - stats['overdue'], stats['overdue']]
            colors = ['#28a745', '#ffc107', '#dc3545']
            
            # Remove zero values
            non_zero = [(label, size, color) for label, size, color in zip(labels, sizes, colors) if size > 0]
            if non_zero:
                labels, sizes, colors = zip(*non_zero)
                ax1.pie(sizes, labels=labels, colors=colors, autopct='%1.1f%%', startangle=90)
            ax1.set_title('Task Completion Status')
        
        # 2. Category Distribution Bar Chart
        categories = self.get_category_distribution()
        if categories:
            ax2.bar(categories.keys(), categories.values(), color='#007bff')
            ax2.set_title('Tasks by Category')
            ax2.set_xlabel('Category')
            ax2.set_ylabel('Number of Tasks')
            plt.setp(ax2.get_xticklabels(), rotation=45, ha='right')
        
        # 3. Priority Distribution
        priorities = self.get_priority_distribution()
        if priorities:
            priority_colors = {'low': '#28a745', 'medium': '#ffc107', 'high': '#dc3545'}
            colors = [priority_colors.get(p, '#6c757d') for p in priorities.keys()]
            ax3.bar(priorities.keys(), priorities.values(), color=colors)
            ax3.set_title('Tasks by Priority')
            ax3.set_xlabel('Priority')
            ax3.set_ylabel('Number of Tasks')
        
        # 4. Completion Trends
        trends = self.get_completion_trends()
        if trends:
            dates = sorted(trends.keys())
            completions = [trends[date] for date in dates]
            ax4.plot(dates, completions, marker='o', linestyle='-', color='#28a745')
            ax4.set_title('Task Completions (Last 30 Days)')
            ax4.set_xlabel('Date')
            ax4.set_ylabel('Tasks Completed')
            plt.setp(ax4.get_xticklabels(), rotation=45, ha='right')
        
        plt.tight_layout()
        
        # Save the plot
        output_file = output_dir / 'task_analytics.png'
        plt.savefig(output_file, dpi=300, bbox_inches='tight')
        print(f"Visualizations saved to: {output_file}")
        
        plt.close()
    
    def export_to_csv(self, output_file=None):
        """Export tasks to CSV format"""
        if not self.tasks:
            print("No tasks to export")
            return
        
        if output_file is None:
            output_file = Path(__file__).parent / '../reports/tasks_export.csv'
        else:
            output_file = Path(output_file)
        
        output_file.parent.mkdir(exist_ok=True)
        
        # Convert tasks to DataFrame
        df = pd.DataFrame(self.tasks)
        
        # Clean up the data
        df['completed'] = df['completed'].map({True: 'Yes', False: 'No'})
        df['createdAt'] = pd.to_datetime(df['createdAt']).dt.strftime('%Y-%m-%d %H:%M:%S')
        df['updatedAt'] = pd.to_datetime(df['updatedAt']).dt.strftime('%Y-%m-%d %H:%M:%S')
        
        # Reorder columns
        column_order = ['id', 'title', 'description', 'priority', 'category', 'dueDate', 'completed', 'createdAt', 'updatedAt']
        df = df.reindex(columns=[col for col in column_order if col in df.columns])
        
        df.to_csv(output_file, index=False)
        print(f"Tasks exported to: {output_file}")

def main():
    """Main function for command-line usage"""
    analytics = TaskAnalytics()
    
    if len(sys.argv) > 1:
        command = sys.argv[1].lower()
        
        if command == 'report':
            output_file = sys.argv[2] if len(sys.argv) > 2 else None
            analytics.generate_report(output_file)
        
        elif command == 'visualize':
            output_dir = sys.argv[2] if len(sys.argv) > 2 else None
            analytics.create_visualizations(output_dir)
        
        elif command == 'export':
            output_file = sys.argv[2] if len(sys.argv) > 2 else None
            analytics.export_to_csv(output_file)
        
        elif command == 'stats':
            stats = analytics.get_basic_stats()
            print(json.dumps(stats, indent=2))
        
        else:
            print("Unknown command. Available commands: report, visualize, export, stats")
    
    else:
        # Default: show basic stats
        print("Task Management Analytics")
        print("=" * 25)
        stats = analytics.get_basic_stats()
        for key, value in stats.items():
            print(f"{key.replace('_', ' ').title()}: {value}")
        
        print("\nProductivity Insights:")
        insights = analytics.get_productivity_insights()
        for insight in insights:
            print(f"  {insight}")

if __name__ == "__main__":
    main()

