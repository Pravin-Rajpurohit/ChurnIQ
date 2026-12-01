
import logging

from logging.config import dictConfig

from backend.app.core.config import settings


def configure_logging():

    log_level = (
        "DEBUG"
        if settings.debug
        else "INFO"
    )

    config = {
        "version": 1,

        "disable_existing_loggers": False,

        "formatters": {
            "standard": {
                "format": (
                    "%(asctime)s | "
                    "%(levelname)s | "
                    "%(name)s | "
                    "%(message)s"
                )
            }
        },

        "handlers": {
            "console": {
                "class": "logging.StreamHandler",
                "formatter": "standard",
                "stream": "ext://sys.stdout"
            }
        },

        "root": {
            "handlers": ["console"],
            "level": log_level
        }
    }

    dictConfig(config)

    logging.getLogger("numba").setLevel(
        logging.WARNING
    )

    logging.getLogger("matplotlib").setLevel(
        logging.WARNING
    )
