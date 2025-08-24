import { useRef, useState, useEffect } from "react";
import { Tabs, Tab, Box, IconButton, Card, CardContent, Typography, Button } from "@mui/material";
import ExamTab from "./ExamTab";
import QuestionsTab from "./QuestionsTab";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";

const colors = [
  "linear-gradient(135deg, #0f9d58, #34a853)",
  "linear-gradient(135deg, #8e2de2, #4a00e0)",
  "linear-gradient(135deg, #2196f3, #21cbf3)",
  "linear-gradient(135deg, #ff6a00, #ee0979)",
  "linear-gradient(135deg, #717ecaff, #97a7f1ff)",
];

const CustomTabs = () => {
  const [value, setValue] = useState(0);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const scrollRef = useRef(null);
  const teacherId = sessionStorage.getItem('teacherAccountId');
  const token = sessionStorage.getItem("accessToken");

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        if (value === 0) {
          const response = await fetch(
            `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/assignments/exams`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const data = await response.json();
          const subjectArray = [...new Set(data?.content?.map(item => item.exam?.subject).filter(Boolean))];
          setSubjects(subjectArray);
        } else {
          const response = await fetch(
            `https://quixtrix-api-9481388c75c4.herokuapp.com/api/v1/teachers/${teacherId}/assignments/questions`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const data = await response.json();
          const subjectArray = [...new Set(data?.content?.map(item => item.questions[0]?.subject).filter(Boolean))];
          setSubjects(subjectArray);
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
      }
    };

    fetchSubjects();
  }, [value]);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -300 : 300;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const handleSelect = (name) => {
    if (selectedSubject === name) {
      setSelectedSubject(null);
    } else {
      setSelectedSubject(name);
    }
  };

  return (
    <>
      <Box sx={{ position: "relative", width: "100%", overflow: "hidden" }}>
        {subjects.length >= 3 && (
        <IconButton
          onClick={() => scroll("left")}
          sx={{
            position: "absolute",
            left: 0,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            bgcolor: "white",
            boxShadow: 2,
            "&:hover": { bgcolor: "grey.200" },
          }}
        >
          <ChevronLeft />
        </IconButton>)}
        <Box
          component="div"
          ref={scrollRef}
          sx={{
            display: "flex",
            gap: 2,
            overflowX: "auto",
            scrollBehavior: "smooth",
            px: subjects.length >= 3 ? 6 : 0,
            py: 2,
            "&::-webkit-scrollbar": { display: "none" },
            "-ms-overflow-style": "none",
            "scrollbar-width": "none",
          }}
        >
          {subjects.map((subject, index) => (
            <Card
              key={index}
              sx={{
                minWidth: 260,
                height: 120,
                flexShrink: 0,
                borderRadius: 3,
                boxShadow: 3,
                background: colors[index % colors.length],
                color: "white",
              }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  height: "100%",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "space-between",
                    width: "100%",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="caption"
                    fontWeight={500}
                    sx={{ textTransform: "uppercase", opacity: 0.7 }}
                  >
                    Subject
                  </Typography>

                  <Typography variant="subtitle2" fontWeight={600}>
                    {subject}
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  size="small"
                  sx={{
                    bgcolor: "white",
                    color: "black",
                    borderRadius: 2,
                    textTransform: "none",
                    px: 2,
                    py: 0.5,
                    "&:hover": { bgcolor: "grey.200" },
                    alignSelf: "flex-start",
                  }}
                  onClick={() => handleSelect(subject)}
                  disabled={selectedSubject && selectedSubject !== subject}                >
                  {selectedSubject === subject ? "Undo" : "Select"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
        {subjects.length >= 3 && (
        <IconButton
          onClick={() => scroll("right")}
          sx={{
            position: "absolute",
            right: 0,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            bgcolor: "white",
            boxShadow: 2,
            "&:hover": { bgcolor: "grey.200" },
          }}
        >
          <ChevronRight />
        </IconButton>)}
      </Box>
      <Box sx={{ mx: "auto", background: "#fff", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
        <Box sx={{ borderBottom: "1px solid #ddd", background: "#fff", position: "sticky", top: 0, zIndex: 10 }}>
          <Tabs
            value={value}
            onChange={(e, newValue) => {setValue(newValue); 
              setSelectedSubject(null)}}
            centered
            TabIndicatorProps={{ style: { display: "none" } }}
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: "bold",
                minHeight: "40px",
                px: 3,
                color: "#888",
                "&:hover": { backgroundColor: "rgba(25,118,210,0.05)" },
              },
              "& .Mui-selected": {
                color: "#1976d2",
                borderBottom: "3px solid #1976d2",
                borderRadius: "4px 4px 0 0",
                background: "#fff",
              },
            }}
          >
            <Tab label="Exam" />
            <Tab label="Questions" />
          </Tabs>
        </Box>

        <Box sx={{ p: 2, overflowY: "hidden" }}>
          {value === 0 && <ExamTab selectedSubject={selectedSubject} />}
          {value === 1 && <QuestionsTab selectedSubject={selectedSubject} />}
        </Box>
      </Box>
    </>
  );
};

export default CustomTabs;
