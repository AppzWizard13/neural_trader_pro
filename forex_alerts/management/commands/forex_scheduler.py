# forex_alerts/management/commands/forex_scheduler.py
from django.core.management.base import BaseCommand
from forex_alerts import scheduler


class Command(BaseCommand):
    help = 'Control forex alerts scheduler'

    def add_arguments(self, parser):
        parser.add_argument(
            'action',
            choices=['start', 'stop'],
            help='Action to perform'
        )

    def handle(self, *args, **options):
        if options['action'] == 'start':
            scheduler.start()
            self.stdout.write(
                self.style.SUCCESS('Forex Alerts Scheduler started!')
            )
        elif options['action'] == 'stop':
            # This would require additional logic to stop the scheduler
            self.stdout.write(
                self.style.SUCCESS('Forex Alerts Scheduler stop requested!')
            )


# command :python manage.py forex_scheduler start
