<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StudentRequest;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    private const SORTABLE = ['student_number', 'first_name', 'last_name', 'email', 'major', 'year', 'gpa', 'status', 'created_at'];

    /** GET /api/students — search, filter, sort, paginate */
    public function index(Request $request)
    {
        $query = Student::query();

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $like = "%{$search}%";
                $q->where('first_name', 'like', $like)
                    ->orWhere('last_name', 'like', $like)
                    ->orWhereRaw("CONCAT(first_name, ' ', last_name) like ?", [$like])
                    ->orWhere('email', 'like', $like)
                    ->orWhere('student_number', 'like', $like)
                    ->orWhere('major', 'like', $like);
            });
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        $sort = in_array($request->query('sort'), self::SORTABLE, true) ? $request->query('sort') : 'created_at';
        $dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';
        $perPage = min(max((int) $request->query('per_page', 10), 1), 100);

        return $query->orderBy($sort, $dir)->paginate($perPage);
    }

    /** GET /api/students/stats */
    public function stats(): JsonResponse
    {
        return response()->json([
            'total' => Student::count(),
            'active' => Student::where('status', 'active')->count(),
            'graduated' => Student::where('status', 'graduated')->count(),
            'suspended' => Student::where('status', 'suspended')->count(),
            'average_gpa' => round((float) Student::whereNotNull('gpa')->avg('gpa'), 2),
        ]);
    }

    /** POST /api/students */
    public function store(StudentRequest $request): JsonResponse
    {
        $student = Student::create($request->validated());

        return response()->json($student, 201);
    }

    /** GET /api/students/{student} */
    public function show(Student $student): JsonResponse
    {
        return response()->json($student);
    }

    /** PUT/PATCH /api/students/{student} */
    public function update(StudentRequest $request, Student $student): JsonResponse
    {
        $student->update($request->validated());

        return response()->json($student->fresh());
    }

    /** DELETE /api/students/{student} */
    public function destroy(Student $student): JsonResponse
    {
        $student->delete();

        return response()->json(null, 204);
    }
}
