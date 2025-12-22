import os
import tempfile
from typing import Literal

from docling.document_converter import DocumentConverter
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Docling UI Backend", version="0.1.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize docling converter
converter = DocumentConverter()


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.post("/convert")
async def convert_document(
    file: UploadFile = File(...),
    format: Literal["markdown", "json"] = Form(default="markdown"),
):
    """
    Convert uploaded PDF to markdown or JSON

    Args:
        file: PDF file to convert
        format: Output format - either 'markdown' or 'json'

    Returns:
        JSON response with converted content
    """
    try:
        # Validate file
        if not file.filename:
            raise HTTPException(status_code=400, detail="No file selected")

        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")

        # Save uploaded file to temp location
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
            content = await file.read()
            tmp_file.write(content)
            tmp_path = tmp_file.name

        try:
            # Convert document using docling
            result = converter.convert(tmp_path)

            if format == "json":
                # Export as JSON
                output = result.document.export_to_dict()
                return {"success": True, "format": "json", "content": output}
            else:
                # Export as Markdown (default)
                output = result.document.export_to_markdown()
                return {"success": True, "format": "markdown", "content": output}

        finally:
            # Clean up temp file
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


@app.post("/convert/both")
async def convert_both_formats(file: UploadFile = File(...)):
    """
    Convert to both markdown and JSON
    Returns both formats in a single response

    Args:
        file: PDF file to convert

    Returns:
        JSON response with both markdown and JSON formats
    """
    try:
        # Validate file
        if not file.filename:
            raise HTTPException(status_code=400, detail="No file selected")

        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")

        # Save uploaded file to temp location
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
            content = await file.read()
            tmp_file.write(content)
            tmp_path = tmp_file.name

        try:
            # Convert document using docling
            result = converter.convert(tmp_path)

            markdown_output = result.document.export_to_markdown()
            json_output = result.document.export_to_dict()

            return {
                "success": True,
                "markdown": markdown_output,
                "json": json_output,
                "filename": file.filename,
            }

        finally:
            # Clean up temp file
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=5000)
