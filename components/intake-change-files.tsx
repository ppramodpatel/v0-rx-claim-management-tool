"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Download,
  Trash2,
  Eye,
  Search,
} from "lucide-react"
import { changeFiles } from "@/lib/mock-data"
import { toast } from "sonner"

export function IntakeChangeFiles() {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    setUploadedFile("medispan_new_upload.csv")
    toast.success("File uploaded successfully", {
      description: "Validation in progress...",
    })
  }

  const filteredFiles = changeFiles.filter(
    (f) =>
      f.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Intake Change Files</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload, validate, and manage Medi-Span change files
        </p>
      </div>

      {/* Upload Zone */}
      <Card>
        <CardContent className="p-6">
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => {
              setUploadedFile("medispan_new_upload.csv")
              toast.success("File uploaded successfully")
            }}
            className={`flex h-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors ${
              isDragging
                ? "border-[#00A758] bg-[#E6F7EF]"
                : "border-input bg-secondary/30 hover:border-[#00A758] hover:bg-[#E6F7EF]/50"
            }`}
          >
            <Upload className="mb-3 h-12 w-12 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              Drag and drop Medi-Span change files here, or click to browse
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Accepted formats: .csv, .xlsx, .xls (Max 50MB)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Validation Summary */}
      {uploadedFile && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Validation Summary - {uploadedFile}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                <FileText className="h-5 w-5 text-[#0066CC]" />
                <div>
                  <p className="text-xl font-semibold text-foreground">12,456</p>
                  <p className="text-xs text-muted-foreground">Total Records</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                <CheckCircle className="h-5 w-5 text-[#10B981]" />
                <div>
                  <p className="text-xl font-semibold text-foreground">12,430</p>
                  <p className="text-xs text-muted-foreground">Valid Records</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                <XCircle className="h-5 w-5 text-red-500" />
                <div>
                  <p className="text-xl font-semibold text-foreground">14</p>
                  <p className="text-xs text-muted-foreground">Invalid Records</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-border p-4">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                <div>
                  <p className="text-xl font-semibold text-foreground">12</p>
                  <p className="text-xs text-muted-foreground">Warnings</p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <Button className="bg-[#00A758] text-white hover:bg-[#008C48]">
                Process File
              </Button>
              <Button variant="outline" onClick={() => setUploadedFile(null)}>
                Cancel
              </Button>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" /> Download Template
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* File History */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Change File History</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search files..."
                className="pl-9 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Filename</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Upload Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Uploaded By</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">File Size</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Records</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map((file) => (
                  <tr key={file.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-[#0066CC] cursor-pointer hover:underline">
                      {file.filename}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(file.uploadDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 text-foreground">{file.uploadedBy}</td>
                    <td className="px-4 py-3 text-muted-foreground">{file.fileSize}</td>
                    <td className="px-4 py-3 text-foreground">{file.records.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          file.status === "Processed"
                            ? "bg-[#E6F7EF] text-[#00A758] hover:bg-[#E6F7EF]"
                            : file.status === "Processing"
                              ? "bg-blue-50 text-[#0066CC] hover:bg-blue-50"
                              : "bg-red-50 text-red-600 hover:bg-red-50"
                        }
                      >
                        {file.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Download className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Trash2 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
