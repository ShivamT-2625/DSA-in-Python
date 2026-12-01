from pydantic import BaseModel
from typing import Literal,Any
from datetime import datetime

class Users(BaseModel):
    name:str
    projects:str
    email:email
  
    
class UploadMeta(BaseModel):
        input_type: Literal["text", "tabular"] = "text"

class PredictInput(BaseModel):
    input_data:list[Any]

class ApiInput(BaseModel):
    input_api:list
    