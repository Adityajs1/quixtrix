import  { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Collapse,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import InfoIcon from "@mui/icons-material/Info";
import Swal from "sweetalert2";
import { format } from "date-fns";

const ExamTable = ({selectedSubject}) => {
  const [examData, setExamData] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [selectedRow, setSelectedRow] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const teacherId = sessionStorage.getItem('teacherAccountId');

  useEffect(() => {
    fetchExams(page, rowsPerPage);
  }, [page, rowsPerPage,selectedSubject]);

  const fetchExams = async (pageNumber = 0, pageSize = 25) => {
    try {
      const token = sessionStorage.getItem("accessToken");
      let url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/assignments/exams?pageNumber=${pageNumber + 1}&pageSize=${pageSize}`;
      if (selectedSubject) {
        url += `&subject=${encodeURIComponent(selectedSubject)}`;
      }
      const response = await fetch(url,{ headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error("Failed to fetch exams");

      const data = await response.json();
      setExamData(data?.content || []);
      setTotalRecords(data?.totalElements || 0);
    } catch (error) {
      Swal.fire("Error", "Could not load exams", "error");
    }
  };

  const handleDelete = async (id) => {
  const token = sessionStorage.getItem("accessToken");

  const result = await Swal.fire({
    title: "Are you sure?",
    text: "This will permanently delete the Exam!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  try {
    const response = await fetch(
      `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/assignments/exams?ids=${id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (!response.ok) throw new Error("Failed to delete Exam");

    Swal.fire("Deleted!", `Exam ${id} deleted successfully.`, "success");
    fetchExams(page, rowsPerPage);
  } catch (error) {
    Swal.fire("Error", "Could not delete the Exam", "error");
  }
};

  const handleDetails = (row) => setSelectedRow(row);

  const handleClose = () => setSelectedRow(null);

  const formatDate = (date) => (date ? format(new Date(date), "dd MMM yyyy, hh:mm a") : "-");

  return (
    <>
      <TableContainer component={Paper} sx={{ maxHeight: "calc(100vh - 230px)", overflowY: "auto" }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {["People", "Cadence Name", "Steps", "Created By", "Group", "Status", "Action"].map((header) => (
                <TableCell key={header} sx={{ fontWeight: "bold", position: "sticky", top: 0, background: "#fff" }}>
                  {header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {examData.map((row) => (
              <TableRow key={row.assignmentId}>
                <TableCell>{`${row.firstName} ${row.lastName}`}</TableCell>
                <TableCell>{row.exam?.examName || "N/A"}</TableCell>
                <TableCell>{row.exam?.gradeLevelId || "N/A"}</TableCell>
                <TableCell>{row.exam?.subject || "N/A"}</TableCell>
                <TableCell>{row.exam?.state || "N/A"}</TableCell>
                <TableCell>{row.status}</TableCell>
                <TableCell>
                <Box sx={{ display: "flex", gap: 1 }}>
                    <IconButton color="error" onClick={() => handleDelete(row?.exam?.examId)}>
                    <DeleteIcon />
                    </IconButton>
                    <IconButton color="primary" onClick={() => handleDetails(row)}>
                    <InfoIcon />
                    </IconButton>
                </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={totalRecords}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[25, 50]}
        />
      </TableContainer>

      <Dialog open={!!selectedRow} onClose={handleClose} maxWidth="sm" fullWidth>
         <DialogTitle>Exam Details</DialogTitle>

        <DialogContent dividers>
            <Collapse in={!!selectedRow} timeout={500} unmountOnExit>
            <Box
                sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 2,
                mt: 2,
                "& .detail-item": {
                    flex: "1 1 calc(50% - 16px)",
                    minWidth: "250px",
                    background: "#f9f9f9",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                },
                "& .detail-label": {
                    fontWeight: "bold",
                    color: "#333",
                    display: "block",
                    marginBottom: "2px",
                },
                "& .detail-value": {
                    color: "#555",
                },
                }}
            >
                <Box className="detail-item">
                <span className="detail-label">Student:</span>
                <span className="detail-value">
                    {selectedRow?.firstName} {selectedRow?.lastName}
                </span>
                </Box>
                <Box className="detail-item">
                <span className="detail-label">Exam Name:</span>
                <span className="detail-value">{selectedRow?.exam?.examName}</span>
                </Box>
                <Box className="detail-item">
                <span className="detail-label">Grade Level:</span>
                <span className="detail-value">{selectedRow?.exam?.gradeLevelId}</span>
                </Box>

                <Box className="detail-item">
                <span className="detail-label">Subject:</span>
                <span className="detail-value">{selectedRow?.exam?.subject}</span>
                </Box>
                <Box className="detail-item">
                <span className="detail-label">State:</span>
                <span className="detail-value">{selectedRow?.exam?.state}</span>
                </Box>
                <Box className="detail-item">
                <span className="detail-label">Status:</span>
                <span className="detail-value">{selectedRow?.status}</span>
                </Box>
                <Box className="detail-item">
                <span className="detail-label">Assigned At:</span>
                <span className="detail-value">{formatDate(selectedRow?.assignedAt)}</span>
                </Box>
                <Box className="detail-item">
                <span className="detail-label">Due Date:</span>
                <span className="detail-value">{formatDate(selectedRow?.dueDate)}</span>
                </Box>
                <Box className="detail-item">
                <span className="detail-label">Year:</span>
                <span className="detail-value">{selectedRow?.exam?.year}</span>
                </Box>
                <Box className="detail-item">
                <span className="detail-label">Attempts:</span>
                <span className="detail-value">{selectedRow?.attempts}</span>
                </Box>
            </Box>
            </Collapse>
        </DialogContent>

        <DialogActions>
            <Button onClick={handleClose}>Close</Button>
        </DialogActions>
      </Dialog>

    </>
  );
};

export default ExamTable;
