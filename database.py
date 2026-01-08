import urllib
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Detect driver again or hardcode if we know it from previous step (it was "SQL Server")
# For robustness, let's use a standard reliable driver if possible, or just "SQL Server" as found.
# "SQL Server" is the legacy driver, but it works.
# Better to use Trusted_Connection=yes for windows auth.

params = urllib.parse.quote_plus("DRIVER={ODBC Driver 17 for SQL Server};SERVER=localhost;DATABASE=PasswordManagerDB;Trusted_Connection=yes;TrustServerCertificate=yes;")
SQLALCHEMY_DATABASE_URL = "mssql+pyodbc:///?odbc_connect=%s" % params

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
