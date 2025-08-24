import { useEffect, useState } from "react";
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

const QuestionTable = ({selectedSubject}) => {
  const [questionData, setQuestionData] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [selectedRow, setSelectedRow] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const teacherId = sessionStorage.getItem('teacherAccountId');
  const token = sessionStorage.getItem("accessToken");

  useEffect(() => {
    fetchQuestions(page, rowsPerPage);
  }, [page, rowsPerPage,selectedSubject]);

  const fetchQuestions = async (pageNumber = 0, pageSize = 25) => {
    try {
        let url = `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/assignments/questions?pageNumber=${pageNumber + 1}&pageSize=${pageSize}`;
        if (selectedSubject) {
            url += `&subject=${encodeURIComponent(selectedSubject)}`;
        }
      const response = await fetch(url,{ headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error("Failed to fetch questions");

      const data = await response.json();
      setQuestionData(data?.content || []);
      setTotalRecords(data?.totalElements || 0);
    } catch (error) {
      Swal.fire("Error", "Could not load questions", "error");
    }
  };

  const handleDetails = (row) => setSelectedRow(row);

  const handleClose = () => setSelectedRow(null);

  const formatDate = (date) => (date ? format(new Date(date), "dd MMM yyyy, hh:mm a") : "-");
  const handleDelete = async (id) => {
  const token = sessionStorage.getItem("accessToken");

  const result = await Swal.fire({
    title: "Are you sure?",
    text: "This will permanently delete the question!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
  });

  if (!result.isConfirmed) return;

  try {
    const response = await fetch(
      `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/assignments/questions?ids=${id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!response.ok) throw new Error("Failed to delete question");
    Swal.fire("Deleted!", `Question ${id} deleted successfully.`, "success");
    fetchQuestions(page, rowsPerPage);
  } catch (error) {
    Swal.fire("Error", "Could not delete the question", "error");
  }
};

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
            {questionData?.map((row) => (
              <TableRow key={row.assignmentId}>
                <TableCell>{`${row.firstName} ${row.lastName}`}</TableCell>
                <TableCell>{row.questions?.[0]?.questionText || "N/A"}</TableCell>
                <TableCell>{row.questions?.[0]?.gradeLevelId || "N/A"}</TableCell>
                <TableCell>{row.questions?.[0]?.subject || "N/A"}</TableCell>
                <TableCell>{row.questions?.[0]?.difficulty || "N/A"}</TableCell>
                <TableCell>{row.status}</TableCell>
                <TableCell sx={{ p: 0 }}>
                    <Box
                        sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        }}
                    >
                    <IconButton color="error" onClick={() => handleDelete(row.questions?.[0]?.questionId)}>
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
        <DialogTitle>Question Details</DialogTitle>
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
                <span className="detail-label">Question:</span>
                <span className="detail-value">{selectedRow?.questions?.[0]?.questionText}</span>
              </Box>

              <Box className="detail-item">
                <span className="detail-label">Grade Level:</span>
                <span className="detail-value">{selectedRow?.questions?.[0]?.gradeLevelId}</span>
              </Box>

              <Box className="detail-item">
                <span className="detail-label">Subject:</span>
                <span className="detail-value">{selectedRow?.questions?.[0]?.subject}</span>
              </Box>

              <Box className="detail-item">
                <span className="detail-label">Difficulty:</span>
                <span className="detail-value">{selectedRow?.questions?.[0]?.difficulty}</span>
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

export default QuestionTable;
