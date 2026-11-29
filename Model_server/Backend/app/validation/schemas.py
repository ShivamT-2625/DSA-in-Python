from pydantic import BaseModel
from typing import Literal
from datetime import datetime

class Users(BaseModel):
    name:str
    projects:str
    email:email
  
    
class UploadMeta(BaseModel):
        input_type: Literal["text", "tabular"] = "text"