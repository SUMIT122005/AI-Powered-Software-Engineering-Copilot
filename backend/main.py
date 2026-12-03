import os
import ast
import json
import base64
import urllib.request
import urllib.error
from urllib.parse import quote

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI


# ============================================================
# ENVIRONMENT
# ============================================================

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-5-mini")
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")

client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None


# ============================================================
# FASTAPI APP
# ============================================================

app = FastAPI(
    title="AI-Powered Software Engineering Copilot",
    description=(
        "AI-powered platform for code analysis, bug detection, "
        "security analysis, automated testing, documentation, "
        "repository intelligence and developer assistance."
    ),
    version="1.0.0",
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# SIMPLE DASHBOARD METRICS
# ============================================================

dashboard_metrics = {
    "projects": 0,
    "issues_found": 0,
    "security_issues": 0,
    "tests_generated": 0,
}


# ============================================================
# REQUEST MODELS
# ============================================================

class CodeRequest(BaseModel):
    code: str
    language: str = "python"


class AssistantRequest(BaseModel):
    code: str
    language: str = "python"
    action: str = "explain"
    question: str = ""


class CompletionRequest(BaseModel):
    code: str
    language: str = "python"
    cursor_line: int = 1
    cursor_column: int = 1


class GitHubRepositoryRequest(BaseModel):
    url: str


class GitHubFilesRequest(BaseModel):
    url: str
    branch: str | None = None


class GitHubFileContentRequest(BaseModel):
    url: str
    path: str
    branch: str | None = None


# ============================================================
# BASIC ROUTES
# ============================================================

@app.get("/")
def root():
    return {
        "success": True,
        "message": "AI-Powered Software Engineering Copilot API is running.",
        "version": "1.0.0",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "openai_configured": bool(OPENAI_API_KEY),
        "github_configured": bool(GITHUB_TOKEN),
    }


@app.get("/api/dashboard/stats")
def dashboard_stats():
    return {
        "success": True,
        "projects": dashboard_metrics["projects"],
        "issues_found": dashboard_metrics["issues_found"],
        "security_issues": dashboard_metrics["security_issues"],
        "tests_generated": dashboard_metrics["tests_generated"],
    }


# ============================================================
# PYTHON CODE ANALYSIS
# ============================================================

def analyze_python_code(code: str):

    issues = []
    warnings = []
    code_smells = []

    if not code.strip():
        issues.append({
            "type": "Empty Code",
            "message": "No source code was provided.",
            "severity": "critical",
        })
        return issues, warnings, code_smells

    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        issues.append({
            "type": "Syntax Error",
            "message": e.msg,
            "line": e.lineno,
            "severity": "critical",
        })
        return issues, warnings, code_smells

    functions = [
        node
        for node in ast.walk(tree)
        if isinstance(
            node,
            (ast.FunctionDef, ast.AsyncFunctionDef),
        )
    ]

    classes = [
        node
        for node in ast.walk(tree)
        if isinstance(node, ast.ClassDef)
    ]

    # Long functions
    for function in functions:
        if hasattr(function, "end_lineno") and function.end_lineno:
            length = function.end_lineno - function.lineno + 1

            if length > 30:
                warnings.append({
                    "type": "Long Function",
                    "message": (
                        f"Function '{function.name}' is "
                        f"{length} lines long."
                    ),
                    "line": function.lineno,
                    "severity": "medium",
                })

    # print()
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name):
                if node.func.id == "print":
                    warnings.append({
                        "type": "Print Statement",
                        "message": (
                            "Consider using a logging framework "
                            "instead of print() in production code."
                        ),
                        "line": getattr(node, "lineno", None),
                        "severity": "low",
                    })

    # TODO / FIXME
    for index, line in enumerate(code.splitlines(), start=1):
        if "TODO" in line or "FIXME" in line:
            code_smells.append({
                "type": "TODO/FIXME",
                "message": "Incomplete implementation marker found.",
                "line": index,
                "severity": "low",
            })

    # Bare except
    for node in ast.walk(tree):
        if isinstance(node, ast.ExceptHandler):
            if node.type is None:
                warnings.append({
                    "type": "Bare Except",
                    "message": (
                        "Avoid bare except clauses. "
                        "Catch specific exceptions."
                    ),
                    "line": getattr(node, "lineno", None),
                    "severity": "medium",
                })

    # Complexity
    for function in functions:

        complexity = 1

        for child in ast.walk(function):
            if isinstance(
                child,
                (
                    ast.If,
                    ast.For,
                    ast.While,
                    ast.Try,
                    ast.With,
                    ast.BoolOp,
                ),
            ):
                complexity += 1

        if complexity > 8:
            warnings.append({
                "type": "High Complexity",
                "message": (
                    f"Function '{function.name}' has "
                    f"an estimated complexity of {complexity}."
                ),
                "line": function.lineno,
                "severity": "medium",
            })

    return issues, warnings, code_smells


# ============================================================
# CODE ANALYSIS API
# ============================================================

@app.post("/api/analyze")
def analyze_code(request: CodeRequest):

    code = request.code

    total_lines = len(code.splitlines())

    code_lines = len([
        line
        for line in code.splitlines()
        if line.strip()
    ])

    if request.language.lower() == "python":

        issues, warnings, code_smells = analyze_python_code(code)

    else:

        issues = []

        warnings = [{
            "type": "Limited Analysis",
            "message": (
                "Advanced AST analysis is currently available "
                f"for Python. Received: {request.language}."
            ),
            "severity": "info",
        }]

        code_smells = []

    dashboard_metrics["issues_found"] = (
        len(issues) +
        len(warnings) +
        len(code_smells)
    )

    return {
        "success": True,
        "language": request.language,
        "total_lines": total_lines,
        "code_lines": code_lines,
        "issues": issues,
        "warnings": warnings,
        "code_smells": code_smells,
        "message": "Code analysis completed successfully.",
    }


# ============================================================
# BUG DETECTION
# ============================================================

@app.post("/api/bugs")
def detect_bugs(request: CodeRequest):

    code = request.code
    bugs = []

    if not code.strip():
        return {
            "success": True,
            "bugs": [],
            "total_bugs": 0,
            "message": "No code provided.",
        }

    if request.language.lower() == "python":

        try:
            tree = ast.parse(code)

        except SyntaxError as e:

            bugs.append({
                "type": "Syntax Error",
                "message": e.msg,
                "line": e.lineno,
                "severity": "critical",
            })

            dashboard_metrics["issues_found"] = len(bugs)

            return {
                "success": True,
                "bugs": bugs,
                "total_bugs": len(bugs),
            }

        # Division by zero
        for node in ast.walk(tree):

            if isinstance(node, ast.BinOp):

                if isinstance(
                    node.op,
                    (ast.Div, ast.FloorDiv, ast.Mod),
                ):

                    if (
                        isinstance(node.right, ast.Constant)
                        and node.right.value == 0
                    ):

                        bugs.append({
                            "type": "Division by Zero",
                            "message": "Division by zero detected.",
                            "line": getattr(node, "lineno", None),
                            "severity": "critical",
                        })

        # Bare except
        for node in ast.walk(tree):

            if isinstance(node, ast.ExceptHandler):

                if node.type is None:

                    bugs.append({
                        "type": "Bare Except",
                        "message": (
                            "Bare except may hide unexpected errors."
                        ),
                        "line": getattr(node, "lineno", None),
                        "severity": "medium",
                    })

        # eval / exec
        for node in ast.walk(tree):

            if isinstance(node, ast.Call):

                if isinstance(node.func, ast.Name):

                    if node.func.id == "eval":

                        bugs.append({
                            "type": "Unsafe eval()",
                            "message": (
                                "eval() can execute arbitrary code "
                                "and should be avoided with untrusted input."
                            ),
                            "line": getattr(node, "lineno", None),
                            "severity": "high",
                        })

                    elif node.func.id == "exec":

                        bugs.append({
                            "type": "Unsafe exec()",
                            "message": (
                                "exec() can execute arbitrary code."
                            ),
                            "line": getattr(node, "lineno", None),
                            "severity": "high",
                        })

        # Mutable defaults
        for node in ast.walk(tree):

            if isinstance(
                node,
                (ast.FunctionDef, ast.AsyncFunctionDef),
            ):

                defaults = node.args.defaults

                for default in defaults:

                    if isinstance(
                        default,
                        (ast.List, ast.Dict, ast.Set),
                    ):

                        bugs.append({
                            "type": "Mutable Default Argument",
                            "message": (
                                f"Function '{node.name}' "
                                "uses a mutable default argument."
                            ),
                            "line": getattr(node, "lineno", None),
                            "severity": "medium",
                        })

    dashboard_metrics["issues_found"] = len(bugs)

    return {
        "success": True,
        "bugs": bugs,
        "total_bugs": len(bugs),
        "message": "Bug detection completed successfully.",
    }


# ============================================================
# SECURITY ANALYSIS
# ============================================================

@app.post("/api/security")
def security_analysis(request: CodeRequest):

    code = request.code
    vulnerabilities = []

    if not code.strip():

        return {
            "success": True,
            "vulnerabilities": [],
            "total_vulnerabilities": 0,
            "message": "No code provided.",
        }

    if request.language.lower() == "python":

        try:
            tree = ast.parse(code)

        except SyntaxError as e:

            vulnerabilities.append({
                "type": "Syntax Error",
                "message": e.msg,
                "line": e.lineno,
                "severity": "critical",
            })

            dashboard_metrics["security_issues"] = len(vulnerabilities)

            return {
                "success": True,
                "vulnerabilities": vulnerabilities,
                "total_vulnerabilities": len(vulnerabilities),
            }

        # eval / exec
        for node in ast.walk(tree):

            if isinstance(node, ast.Call):

                if isinstance(node.func, ast.Name):

                    if node.func.id == "eval":

                        vulnerabilities.append({
                            "type": "Code Execution",
                            "message": (
                                "eval() can execute arbitrary code."
                            ),
                            "line": getattr(node, "lineno", None),
                            "severity": "high",
                        })

                    elif node.func.id == "exec":

                        vulnerabilities.append({
                            "type": "Code Execution",
                            "message": (
                                "exec() can execute arbitrary code."
                            ),
                            "line": getattr(node, "lineno", None),
                            "severity": "high",
                        })

        # Hardcoded secrets
        secret_names = {
            "password",
            "passwd",
            "api_key",
            "apikey",
            "secret_key",
            "token",
            "access_token",
        }

        for node in ast.walk(tree):

            if isinstance(node, ast.Assign):

                for target in node.targets:

                    if isinstance(target, ast.Name):

                        if target.id.lower() in secret_names:

                            if isinstance(node.value, ast.Constant):

                                if isinstance(
                                    node.value.value,
                                    str,
                                ):

                                    vulnerabilities.append({
                                        "type": "Hardcoded Secret",
                                        "message": (
                                            f"Possible hardcoded secret "
                                            f"found in '{target.id}'."
                                        ),
                                        "line": getattr(
                                            node,
                                            "lineno",
                                            None,
                                        ),
                                        "severity": "high",
                                    })

        # Weak hashing
        for node in ast.walk(tree):

            if isinstance(node, ast.Call):

                if isinstance(node.func, ast.Attribute):

                    if node.func.attr in {"md5", "sha1"}:

                        vulnerabilities.append({
                            "type": "Weak Hashing",
                            "message": (
                                f"{node.func.attr} is considered "
                                "weak for security-sensitive hashing."
                            ),
                            "line": getattr(node, "lineno", None),
                            "severity": "medium",
                        })

        # os.system
        for node in ast.walk(tree):

            if isinstance(node, ast.Call):

                if isinstance(node.func, ast.Attribute):

                    if (
                        node.func.attr == "system"
                        and isinstance(node.func.value, ast.Name)
                        and node.func.value.id == "os"
                    ):

                        vulnerabilities.append({
                            "type": "Command Injection Risk",
                            "message": (
                                "os.system() can execute operating "
                                "system commands."
                            ),
                            "line": getattr(node, "lineno", None),
                            "severity": "high",
                        })

        # pickle.loads
        for node in ast.walk(tree):

            if isinstance(node, ast.Call):

                if isinstance(node.func, ast.Attribute):

                    if (
                        node.func.attr == "loads"
                        and isinstance(node.func.value, ast.Name)
                        and node.func.value.id == "pickle"
                    ):

                        vulnerabilities.append({
                            "type": "Unsafe Deserialization",
                            "message": (
                                "pickle.loads() can be unsafe "
                                "with untrusted data."
                            ),
                            "line": getattr(node, "lineno", None),
                            "severity": "high",
                        })

        # Dynamic SQL
        for node in ast.walk(tree):

            if isinstance(node, ast.Call):

                if isinstance(node.func, ast.Attribute):

                    if node.func.attr == "execute" and node.args:

                        first_arg = node.args[0]

                        if isinstance(first_arg, ast.JoinedStr):

                            vulnerabilities.append({
                                "type": "SQL Injection Risk",
                                "message": (
                                    "Dynamic SQL detected in execute()."
                                ),
                                "line": getattr(
                                    node,
                                    "lineno",
                                    None,
                                ),
                                "severity": "high",
                            })

                        elif isinstance(first_arg, ast.BinOp):

                            vulnerabilities.append({
                                "type": "SQL Injection Risk",
                                "message": (
                                    "String-built SQL may be "
                                    "vulnerable to injection."
                                ),
                                "line": getattr(
                                    node,
                                    "lineno",
                                    None,
                                ),
                                "severity": "high",
                            })

    dashboard_metrics["security_issues"] = len(vulnerabilities)

    return {
        "success": True,
        "vulnerabilities": vulnerabilities,
        "total_vulnerabilities": len(vulnerabilities),
        "message": "Security analysis completed successfully.",
    }


# ============================================================
# AUTOMATED TEST GENERATION
# ============================================================

@app.post("/api/tests")
def generate_tests(request: CodeRequest):

    tests = []

    if not request.code.strip():

        return {
            "success": True,
            "tests": [],
            "total_tests": 0,
            "message": "No code provided.",
        }

    if request.language.lower() == "python":

        try:
            tree = ast.parse(request.code)

        except SyntaxError as e:

            return {
                "success": False,
                "tests": [],
                "total_tests": 0,
                "message": f"Syntax error: {e.msg}",
            }

        functions = [
            node
            for node in ast.walk(tree)
            if isinstance(
                node,
                (ast.FunctionDef, ast.AsyncFunctionDef),
            )
        ]

        for function in functions:

            function_name = function.name

            tests.append({
                "function": function_name,
                "type": "Basic Test",
                "description": (
                    f"Test normal execution of {function_name}."
                ),
                "test_code": (
                    f"def test_{function_name}_basic():\n"
                    f"    result = {function_name}()\n"
                    f"    assert result is not None"
                ),
            })

            tests.append({
                "function": function_name,
                "type": "Edge Case",
                "description": (
                    f"Test edge-case behavior of {function_name}."
                ),
                "test_code": (
                    f"def test_{function_name}_edge_case():\n"
                    f"    # Test empty, zero or boundary input\n"
                    f"    pass"
                ),
            })

            tests.append({
                "function": function_name,
                "type": "Exception Test",
                "description": (
                    f"Test invalid input handling for {function_name}."
                ),
                "test_code": (
                    f"def test_{function_name}_invalid_input():\n"
                    f"    # Verify appropriate exception handling\n"
                    f"    pass"
                ),
            })

    dashboard_metrics["tests_generated"] = len(tests)

    return {
        "success": True,
        "tests": tests,
        "total_tests": len(tests),
        "message": "Test generation completed successfully.",
    }


# ============================================================
# REPOSITORY INTELLIGENCE
# ============================================================

@app.post("/api/repository")
def repository_analysis(request: CodeRequest):

    code = request.code

    if not code.strip():

        return {
            "success": True,
            "functions": [],
            "classes": [],
            "imports": [],
            "structure": [],
            "insights": [],
            "total_lines": 0,
            "code_lines": 0,
            "message": "No code provided.",
        }

    total_lines = len(code.splitlines())

    code_lines = len([
        line
        for line in code.splitlines()
        if line.strip()
    ])

    functions = []
    classes = []
    imports = []
    structure = []
    insights = []

    if request.language.lower() == "python":

        try:
            tree = ast.parse(code)

        except SyntaxError as e:

            return {
                "success": False,
                "functions": [],
                "classes": [],
                "imports": [],
                "structure": [],
                "insights": [],
                "total_lines": total_lines,
                "code_lines": code_lines,
                "message": f"Syntax error: {e.msg}",
            }

        for node in ast.walk(tree):

            if isinstance(
                node,
                (ast.FunctionDef, ast.AsyncFunctionDef),
            ):

                functions.append(node.name)

            elif isinstance(node, ast.ClassDef):

                classes.append(node.name)

            elif isinstance(node, ast.Import):

                for alias in node.names:
                    imports.append(alias.name)

            elif isinstance(node, ast.ImportFrom):

                if node.module:
                    imports.append(node.module)

        structure = [
            {
                "type": "function",
                "name": name,
            }
            for name in functions
        ]

        structure.extend([
            {
                "type": "class",
                "name": name,
            }
            for name in classes
        ])

        if functions:
            insights.append(
                f"Detected {len(functions)} function(s)."
            )

        if classes:
            insights.append(
                f"Detected {len(classes)} class(es)."
            )

        if imports:
            insights.append(
                f"Detected {len(imports)} import(s)."
            )

    return {
        "success": True,
        "functions": functions,
        "classes": classes,
        "imports": imports,
        "structure": structure,
        "insights": insights,
        "total_lines": total_lines,
        "code_lines": code_lines,
        "message": "Repository analysis completed successfully.",
    }


# ============================================================
# DOCUMENTATION GENERATOR
# ============================================================

@app.post("/api/documentation")
def generate_documentation(request: CodeRequest):

    documentation = []

    if not request.code.strip():

        return {
            "success": True,
            "documentation": [],
            "total_items": 0,
            "message": "No code provided.",
        }

    if request.language.lower() == "python":

        try:
            tree = ast.parse(request.code)

        except SyntaxError as e:

            return {
                "success": False,
                "documentation": [],
                "total_items": 0,
                "message": f"Syntax error: {e.msg}",
            }

        for node in ast.walk(tree):

            if isinstance(
                node,
                (ast.FunctionDef, ast.AsyncFunctionDef),
            ):

                docstring = ast.get_docstring(node)

                if not docstring:
                    docstring = (
                        f"Function that performs the "
                        f"'{node.name}' operation."
                    )

                parameters = [
                    arg.arg
                    for arg in node.args.args
                ]

                documentation.append({
                    "type": "function",
                    "name": node.name,
                    "parameters": parameters,
                    "docstring": docstring,
                    "generated_documentation": (
                        f"### {node.name}\n\n"
                        f"{docstring}\n\n"
                        f"**Parameters:** "
                        f"{', '.join(parameters) if parameters else 'None'}"
                    ),
                })

            elif isinstance(node, ast.ClassDef):

                docstring = ast.get_docstring(node)

                if not docstring:
                    docstring = (
                        f"Class representing '{node.name}'."
                    )

                documentation.append({
                    "type": "class",
                    "name": node.name,
                    "docstring": docstring,
                    "generated_documentation": (
                        f"## {node.name}\n\n"
                        f"{docstring}"
                    ),
                })

    return {
        "success": True,
        "documentation": documentation,
        "total_items": len(documentation),
        "message": "Documentation generated successfully.",
    }


# ============================================================
# RULE-BASED AI ASSISTANT FALLBACK
# ============================================================

def rule_based_assistant(
    code: str,
    language: str,
    action: str,
    question: str = "",
):

    if not code.strip():
        return "Please provide source code so I can analyze it."

    if action == "explain":
        return (
            "This code can be analyzed by examining its "
            "functions, classes, control flow and dependencies. "
            "For detailed AI-powered explanation, configure "
            "OPENAI_API_KEY in the backend .env file."
        )

    if action == "bugs":

        issues, warnings, smells = analyze_python_code(code)

        return (
            f"Static analysis found {len(issues)} issue(s), "
            f"{len(warnings)} warning(s), and "
            f"{len(smells)} code smell(s)."
        )

    if action == "security":
        return (
            "Review the code for hardcoded secrets, unsafe "
            "evaluation, command execution, insecure "
            "deserialization and weak cryptographic algorithms."
        )

    if action == "improve":
        return (
            "Consider improving readability, error handling, "
            "function size, naming, logging and test coverage."
        )

    if action == "documentation":
        return (
            "Add clear documentation for functions, classes, "
            "parameters, return values and important logic."
        )

    return (
        "I can help explain, debug, secure, improve, "
        "test and document your code."
    )


# ============================================================
# AI ASSISTANT
# ============================================================

@app.post("/api/assistant")
def ai_assistant(request: AssistantRequest):

    if not request.code.strip():

        return {
            "success": False,
            "ai_powered": False,
            "message": "Please provide code.",
        }

    action_prompts = {

        "explain": (
            "Explain the supplied code clearly. "
            "Describe its purpose, important functions, "
            "control flow and potential concerns."
        ),

        "bugs": (
            "Analyze the supplied code for bugs and logical "
            "errors. Explain each problem and how to fix it."
        ),

        "security": (
            "Perform a security review of the supplied code. "
            "Identify vulnerabilities, their severity and "
            "recommended fixes."
        ),

        "improve": (
            "Suggest improvements to the supplied code for "
            "readability, maintainability, performance and "
            "software engineering best practices."
        ),

        "documentation": (
            "Generate useful technical documentation for the "
            "supplied code, including functions, parameters, "
            "classes and important behavior."
        ),
    }

    selected_prompt = action_prompts.get(
        request.action,
        action_prompts["explain"],
    )

    user_question = request.question.strip()

    prompt_parts = [
        "You are an expert software engineering AI assistant.",
        "",
        f"Programming language: {request.language}",
        f"Requested action: {request.action}",
        "",
        "Task:",
        selected_prompt,
        "",
        "User's additional question:",
        user_question if user_question else "No additional question.",
        "",
        "Important instructions:",
        "- Analyze only the supplied code.",
        "- Do not invent files, functions or vulnerabilities.",
        "- If something cannot be determined, say so.",
        "- Give technically accurate answers.",
        "- Use Markdown.",
        "- Be helpful to a software engineering student.",
        "",
        "CODE:",
        f"```{request.language}",
        request.code,
        "```",
    ]

    prompt = "\n".join(prompt_parts)

    if client:

        try:

            response = client.responses.create(
                model=OPENAI_MODEL,
                instructions=(
                    "You are an expert software engineering "
                    "assistant specializing in code analysis, "
                    "debugging, security, testing, "
                    "documentation and software architecture."
                ),
                input=prompt,
            )

            ai_text = response.output_text.strip()

            return {
                "success": True,
                "ai_powered": True,
                "language": request.language,
                "action": request.action,
                "response": ai_text,
                "suggestions": [],
                "message": "AI response generated successfully.",
            }

        except Exception as e:

            print(f"AI assistant error: {str(e)}")

            fallback = rule_based_assistant(
                request.code,
                request.language,
                request.action,
                request.question,
            )

            return {
                "success": True,
                "ai_powered": False,
                "language": request.language,
                "action": request.action,
                "response": fallback,
                "suggestions": [
                    "Check your OpenAI API key.",
                    "Check your internet connection.",
                    "Check the configured OpenAI model.",
                ],
                "message": f"AI service unavailable: {str(e)}",
            }

    fallback = rule_based_assistant(
        request.code,
        request.language,
        request.action,
        request.question,
    )

    return {
        "success": True,
        "ai_powered": False,
        "language": request.language,
        "action": request.action,
        "response": fallback,
        "suggestions": [
            "Configure OPENAI_API_KEY to enable AI-powered responses."
        ],
        "message": "Using rule-based assistant fallback.",
    }


# ============================================================
# RULE-BASED CODE COMPLETION
# ============================================================

def rule_based_completion(code: str, language: str):

    suggestions = []

    if language.lower() == "python":

        try:

            tree = ast.parse(code)

            functions = [
                node
                for node in ast.walk(tree)
                if isinstance(
                    node,
                    (ast.FunctionDef, ast.AsyncFunctionDef),
                )
            ]

            # Missing docstrings
            for node in functions:

                if not ast.get_docstring(node):

                    suggestions.append({
                        "title": f"Add documentation to {node.name}()",
                        "type": "Documentation",
                        "priority": "low",
                        "description": (
                            f"Add a docstring to '{node.name}'."
                        ),
                        "code": (
                            '"""Describe what this function does."""'
                        ),
                    })

            # Large functions
            for node in functions:

                if (
                    hasattr(node, "end_lineno")
                    and node.end_lineno
                    and node.end_lineno - node.lineno + 1 > 30
                ):

                    suggestions.append({
                        "title": f"Refactor {node.name}()",
                        "type": "Maintainability",
                        "priority": "medium",
                        "description": (
                            f"Function '{node.name}' is large "
                            "and could be split into smaller functions."
                        ),
                        "code": (
                            "# TODO: Extract complex logic "
                            "into smaller functions"
                        ),
                    })

            # print / eval / exec
            for node in ast.walk(tree):

                if isinstance(node, ast.Call):

                    if isinstance(node.func, ast.Name):

                        if node.func.id == "print":

                            suggestions.append({
                                "title": "Use logging",
                                "type": "Quality",
                                "priority": "low",
                                "description": (
                                    "Replace print() with logging "
                                    "for production code."
                                ),
                                "code": (
                                    "import logging\n"
                                    "logger = logging.getLogger(__name__)\n"
                                    "logger.info('message')"
                                ),
                            })

                        elif node.func.id in {"eval", "exec"}:

                            suggestions.append({
                                "title": (
                                    f"Remove unsafe {node.func.id}()"
                                ),
                                "type": "Security",
                                "priority": "high",
                                "description": (
                                    f"Avoid {node.func.id}() because "
                                    "it can execute arbitrary code."
                                ),
                                "code": (
                                    "# Replace dynamic code execution "
                                    "with safe explicit logic."
                                ),
                            })

            # Unit test
            if functions:

                first_function = functions[0]

                suggestions.append({
                    "title": (
                        f"Add test for {first_function.name}()"
                    ),
                    "type": "Testing",
                    "priority": "low",
                    "description": (
                        f"Add a basic unit test for "
                        f"{first_function.name}."
                    ),
                    "code": (
                        f"def test_{first_function.name}():\n"
                        f"    # Add appropriate test inputs\n"
                        f"    result = {first_function.name}()\n"
                        f"    assert result is not None"
                    ),
                })

        except SyntaxError as e:

            suggestions.append({
                "title": "Fix Syntax Error",
                "type": "Syntax",
                "priority": "high",
                "description": e.msg,
                "code": (
                    "# Fix the syntax error reported above."
                ),
            })

    else:

        suggestions.append({
            "title": "Improve Code Structure",
            "type": "Quality",
            "priority": "low",
            "description": (
                "Improve code structure and error handling."
            ),
            "code": (
                "// TODO: Improve error handling "
                "and code structure"
            ),
        })

    if not suggestions:

        suggestions.append({
            "title": "Add Code Documentation",
            "type": "Documentation",
            "priority": "low",
            "description": (
                "Add documentation to improve code maintainability."
            ),
            "code": (
                '"""Add a useful description here."""'
            ),
        })

    return suggestions[:3]


# ============================================================
# AI CODE COMPLETION
# ============================================================

@app.post("/api/completion")
def code_completion(request: CompletionRequest):

    if not request.code.strip():

        return {
            "success": True,
            "ai_powered": False,
            "suggestions": [],
            "total_suggestions": 0,
            "message": "No code provided.",
        }

    # --------------------------------------------------------
    # AI COMPLETION
    # --------------------------------------------------------

    if client:

        prompt = (
            "You are an expert software engineer and AI code "
            "completion assistant.\n\n"
            f"Programming language: {request.language}\n"
            f"Cursor line: {request.cursor_line}\n"
            f"Cursor column: {request.cursor_column}\n\n"
            "Analyze ONLY the supplied source code.\n\n"
            "Return up to 3 useful improvements.\n\n"
            "IMPORTANT RULES:\n"
            "1. Every suggestion MUST contain a non-empty code field.\n"
            "2. The code field must contain actual code.\n"
            "3. Code must be appropriate for the requested language.\n"
            "4. Do not return only explanations.\n"
            "5. Do not rewrite the entire program.\n"
            "6. Keep code concise.\n"
            "7. Do not use Markdown fences inside JSON.\n"
            "8. Return ONLY valid JSON.\n\n"
            "Return exactly this structure:\n"
            "{\n"
            '  "suggestions": [\n'
            "    {\n"
            '      "title": "Short title",\n'
            '      "type": "Quality",\n'
            '      "priority": "low",\n'
            '      "description": "Short explanation",\n'
            '      "code": "Actual code to insert"\n'
            "    }\n"
            "  ]\n"
            "}\n\n"
            "SOURCE CODE:\n"
            f"```{request.language}\n"
            f"{request.code}\n"
            "```\n"
        )

        try:

            response = client.responses.create(
                model=OPENAI_MODEL,
                instructions=(
                    "You are an AI code completion engine. "
                    "Return ONLY valid JSON. "
                    "Every suggestion must contain a non-empty "
                    "'code' field with actual source code."
                ),
                input=prompt,
            )

            ai_text = response.output_text.strip()

            # Remove Markdown fences
            if ai_text.startswith("```"):

                lines = ai_text.splitlines()

                if lines and lines[0].strip().startswith("```"):
                    lines = lines[1:]

                if lines and lines[-1].strip() == "```":
                    lines = lines[:-1]

                ai_text = "\n".join(lines).strip()

            parsed = json.loads(ai_text)

            ai_suggestions = parsed.get("suggestions", [])

            valid_suggestions = []

            if isinstance(ai_suggestions, list):

                for suggestion in ai_suggestions:

                    if not isinstance(suggestion, dict):
                        continue

                    suggestion_code = str(
                        suggestion.get("code", "")
                    ).strip()

                    if not suggestion_code:
                        continue

                    valid_suggestions.append({
                        "title": str(
                            suggestion.get(
                                "title",
                                "AI Code Improvement",
                            )
                        ),
                        "type": str(
                            suggestion.get(
                                "type",
                                "Quality",
                            )
                        ),
                        "priority": str(
                            suggestion.get(
                                "priority",
                                "low",
                            )
                        ),
                        "description": str(
                            suggestion.get(
                                "description",
                                "AI-generated code improvement.",
                            )
                        ),
                        "code": suggestion_code,
                    })

            if valid_suggestions:

                return {
                    "success": True,
                    "ai_powered": True,
                    "suggestions": valid_suggestions[:3],
                    "total_suggestions": min(
                        len(valid_suggestions),
                        3,
                    ),
                    "message": (
                        "AI code suggestions generated successfully."
                    ),
                }

            print(
                "AI completion returned no valid code suggestions."
            )

        except json.JSONDecodeError as e:

            print(
                f"AI completion JSON error: {str(e)}"
            )

        except Exception as e:

            print(
                f"AI completion error: {str(e)}"
            )

    # --------------------------------------------------------
    # RULE-BASED FALLBACK
    # --------------------------------------------------------

    suggestions = rule_based_completion(
        request.code,
        request.language,
    )

    return {
        "success": True,
        "ai_powered": False,
        "suggestions": suggestions,
        "total_suggestions": len(suggestions),
        "message": (
            "Code suggestions generated successfully."
        ),
    }


# ============================================================
# GITHUB HELPERS
# ============================================================

def parse_github_url(url: str):

    url = url.strip().rstrip("/")

    parts = url.split("/")

    if len(parts) < 5:
        raise ValueError(
            "Invalid GitHub repository URL."
        )

    if parts[0] not in {"http:", "https:"}:
        raise ValueError(
            "GitHub URL must start with http:// or https://."
        )

    if parts[2].lower() != "github.com":
        raise ValueError(
            "URL must be a GitHub repository URL."
        )

    owner = parts[3]
    repo = parts[4]

    if repo.endswith(".git"):
        repo = repo[:-4]

    if not owner or not repo:
        raise ValueError(
            "GitHub owner or repository name is missing."
        )

    return owner, repo


def github_request(url: str):

    headers = {
        "User-Agent": "AI-Software-Engineering-Copilot",
        "Accept": "application/vnd.github+json",
    }

    if GITHUB_TOKEN:

        headers["Authorization"] = (
            f"Bearer {GITHUB_TOKEN}"
        )

    request = urllib.request.Request(
        url,
        headers=headers,
    )

    return urllib.request.urlopen(
        request,
        timeout=30,
    )


def github_json(url: str):

    with github_request(url) as response:

        data = response.read().decode("utf-8")

        return json.loads(data)


# ============================================================
# GITHUB REPOSITORY
# ============================================================

@app.post("/api/github/repository")
def github_repository(
    request: GitHubRepositoryRequest,
):

    try:

        owner, repo = parse_github_url(
            request.url
        )

        api_url = (
            f"https://api.github.com/repos/"
            f"{owner}/{repo}"
        )

        data = github_json(api_url)

        dashboard_metrics["projects"] = max(
            dashboard_metrics["projects"],
            1,
        )

        return {
            "success": True,
            "repository": {
                "name": data.get("name"),
                "full_name": data.get("full_name"),
                "owner": data.get("owner", {}).get("login"),
                "description": data.get("description"),
                "default_branch": data.get("default_branch"),
                "language": data.get("language"),
                "stars": data.get(
                    "stargazers_count",
                    0,
                ),
                "forks": data.get(
                    "forks_count",
                    0,
                ),
                "open_issues": data.get(
                    "open_issues_count",
                    0,
                ),
                "private": data.get(
                    "private",
                    False,
                ),
                "html_url": data.get("html_url"),
            },
            "message": (
                "GitHub repository connected successfully."
            ),
        }

    except urllib.error.HTTPError as e:

        try:
            detail = e.read().decode("utf-8")
        except Exception:
            detail = str(e)

        return {
            "success": False,
            "message": (
                f"GitHub API error {e.code}: {detail}"
            ),
        }

    except Exception as e:

        return {
            "success": False,
            "message": str(e),
        }


# ============================================================
# GITHUB METADATA
# ============================================================

@app.post("/api/github/metadata")
def github_metadata(
    request: GitHubRepositoryRequest,
):

    try:

        owner, repo = parse_github_url(
            request.url
        )

        api_url = (
            f"https://api.github.com/repos/"
            f"{owner}/{repo}"
        )

        data = github_json(api_url)

        return {
            "success": True,
            "metadata": data,
            "message": "GitHub metadata loaded successfully.",
        }

    except urllib.error.HTTPError as e:

        try:
            detail = e.read().decode("utf-8")
        except Exception:
            detail = str(e)

        return {
            "success": False,
            "message": (
                f"GitHub API error {e.code}: {detail}"
            ),
        }

    except Exception as e:

        return {
            "success": False,
            "message": str(e),
        }


# ============================================================
# GITHUB FILES
# ============================================================

@app.post("/api/github/files")
def github_files(
    request: GitHubFilesRequest,
):

    try:

        owner, repo = parse_github_url(
            request.url
        )

        repo_url = (
            f"https://api.github.com/repos/"
            f"{owner}/{repo}"
        )

        metadata = github_json(repo_url)

        branch = (
            request.branch
            or metadata.get("default_branch")
            or "main"
        )

        encoded_branch = quote(
            branch,
            safe="",
        )

        tree_url = (
            f"https://api.github.com/repos/"
            f"{owner}/{repo}/git/trees/"
            f"{encoded_branch}?recursive=1"
        )

        tree_data = github_json(tree_url)

        files = []

        for item in tree_data.get("tree", []):

            if item.get("type") == "blob":

                files.append({
                    "path": item.get("path"),
                    "sha": item.get("sha"),
                    "size": item.get("size"),
                    "type": "file",
                })

        return {
            "success": True,
            "branch": branch,
            "files": files,
            "total_files": len(files),
            "truncated": tree_data.get(
                "truncated",
                False,
            ),
            "message": (
                "GitHub repository files loaded successfully."
            ),
        }

    except urllib.error.HTTPError as e:

        try:
            detail = e.read().decode("utf-8")
        except Exception:
            detail = str(e)

        return {
            "success": False,
            "files": [],
            "total_files": 0,
            "message": (
                f"GitHub API error {e.code}: {detail}"
            ),
        }

    except Exception as e:

        return {
            "success": False,
            "files": [],
            "total_files": 0,
            "message": str(e),
        }


# ============================================================
# GITHUB FILE CONTENT
# ============================================================

@app.post("/api/github/file-content")
def github_file_content(
    request: GitHubFileContentRequest,
):

    try:

        owner, repo = parse_github_url(
            request.url
        )

        repo_url = (
            f"https://api.github.com/repos/"
            f"{owner}/{repo}"
        )

        metadata = github_json(repo_url)

        branch = (
            request.branch
            or metadata.get("default_branch")
            or "main"
        )

        encoded_path = quote(
            request.path.strip("/"),
            safe="/",
        )

        encoded_branch = quote(
            branch,
            safe="",
        )

        contents_url = (
            f"https://api.github.com/repos/"
            f"{owner}/{repo}/contents/"
            f"{encoded_path}"
            f"?ref={encoded_branch}"
        )

        data = github_json(contents_url)

        if data.get("type") != "file":

            return {
                "success": False,
                "message": (
                    "The selected GitHub path is not a file."
                ),
            }

        encoded_content = data.get(
            "content",
            "",
        )

        encoded_content = (
            encoded_content
            .replace("\n", "")
            .replace("\r", "")
        )

        content = base64.b64decode(
            encoded_content
        ).decode(
            "utf-8",
            errors="replace",
        )

        return {
            "success": True,
            "file": {
                "name": data.get("name"),
                "path": data.get("path"),
                "size": data.get("size"),
                "sha": data.get("sha"),
                "html_url": data.get("html_url"),
            },
            "content": content,
            "branch": branch,
            "message": (
                "GitHub file content loaded successfully."
            ),
        }

    except urllib.error.HTTPError as e:

        try:
            detail = e.read().decode("utf-8")
        except Exception:
            detail = str(e)

        return {
            "success": False,
            "message": (
                f"GitHub API error {e.code}: {detail}"
            ),
        }

    except Exception as e:

        return {
            "success": False,
            "message": str(e),
        }


# ============================================================
# STARTUP
# ============================================================

@app.on_event("startup")
def startup_event():

    print("=" * 60)
    print("AI-Powered Software Engineering Copilot Backend")
    print("=" * 60)
    print(
        f"OpenAI configured: {bool(OPENAI_API_KEY)}"
    )
    print(
        f"OpenAI model: {OPENAI_MODEL}"
    )
    print(
        f"GitHub token configured: {bool(GITHUB_TOKEN)}"
    )
    print(
        "API documentation: http://127.0.0.1:8000/docs"
    )
    print("=" * 60)

