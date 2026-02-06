import os
from flask import Flask, render_template, g
from dotenv import load_dotenv

load_dotenv()

def create_app(test_config=None):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        SECRET_KEY=os.getenv("SECRET_KEY", "dev"),
        DATABASE=os.path.join(
            app.instance_path,
            os.getenv("DATABASE_NAME", "task_management.sqlite")
        ),
        LIMIT =int(os.getenv("LIMIT", 10)),
        LIMIT_KORISNICI = int(os.getenv("LIMIT_KORISNICI", 10))
    )

    if test_config is None:
        app.config.from_pyfile('config.py', silent=True)
    else:
        app.config.from_mapping(test_config)

    try:
        os.makedirs(app.instance_path)
    except OSError:
        pass
    
    from . import db
    db.init_app(app)

    @app.route('/', methods=['GET'])
    def pocetna():
        print(g.korisnik)
        return render_template('index.html')

    from . import auth
    app.register_blueprint(auth.bp)

    from . import zadaci
    app.register_blueprint(zadaci.bp)

    from . import korisnici
    app.register_blueprint(korisnici.bp)
    
    @app.errorhandler(404)
    def stranica_nije_pronadjena(error):
        return render_template('404.html'), 404

    return app