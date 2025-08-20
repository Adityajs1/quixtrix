import { useRef, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
   Chip,
  Avatar,
  TableContainer,
  TablePagination,
} from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import PauseCircleIcon from "@mui/icons-material/PauseCircle";
import StopCircleIcon from "@mui/icons-material/StopCircle";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";

const cards = [
  {
    title: "inibus Bonorum et Malorum",
    subtitle: "vero eos et accusamus",
    button: "Start Learning",
    color: "linear-gradient(135deg, #0f9d58, #34a853)", 
  },
  {
    title: "inibus Bonorum et Malorum",
    subtitle: "vero eos et accusamus",
    button: "Start Learning",
    color: "linear-gradient(135deg, #8e2de2, #4a00e0)", 
  },
  {
    title: "inibus Bonorum et Malorum",
    subtitle: "vero eos et accusamus",
    button: "Get Started",
    color: "linear-gradient(135deg, #2196f3, #21cbf3)", 
  },
  {
    title: "inibus Bonorum et Malorum",
    subtitle: "vero eos et accusamus",
    button: "Start",
    color: "linear-gradient(135deg, #ff6a00, #ee0979)", 
  },
  {
    title: "inibus Bonorum et Malorum",
    subtitle: "vero eos et accusamus",
    button: "Start",
    color: "linear-gradient(135deg, #ff6a00, #ee0979)", 
  },
];
const rows = [
    {
      people: "0",
      cadence: "500 Folsom",
      steps: 15,
      createdBy: "Mark Dyte",
      groupFlag: "🇫🇷",
      group: "Inside Sales FR",
      status: "In progress",
    },
    {
      people: "123",
      cadence: "Hyatt Regency Embarcadero SF Public",
      steps: 15,
      createdBy: "Louis Litt",
      groupFlag: "🇫🇷",
      group: "Outbound FR",
      status: "In progress",
    },
    {
      people: "123",
      cadence: "CVS Pharmacy 921 Market St",
      steps: 15,
      createdBy: "Mike Ross",
      groupFlag: "🇬🇧",
      group: "Inside Sales UK",
      status: "Paused",
    },
    {
      people: "123",
      cadence: "Baxter Building",
      steps: 15,
      createdBy: "Steff Styles",
      groupFlag: "🇫🇷",
      group: "Dev FR",
      status: "In progress",
    },
    {
      people: "123",
      cadence: "510 North Broad Street",
      steps: 15,
      createdBy: "Stanley Jade",
      groupFlag: "🇬🇧",
      group: "Dev UK",
      status: "In progress",
    },
    {
      people: "123",
      cadence: "Bay City College Campus Expansion Project",
      steps: 15,
      createdBy: "Stanley Jade",
      groupFlag: "🇬🇧",
      group: "Outbound UK",
      status: "Paused",
    },
    {
      people: "123",
      cadence: "Renoir Hotel Fire Damage",
      steps: 15,
      createdBy: "Stanley Jade",
      groupFlag: "🇫🇷",
      group: "SF Devs FR",
      status: "In progress",
    },
    {
      people: "123",
      cadence: "Seranno Model Room 806",
      steps: 15,
      createdBy: "Stanley Jade",
      groupFlag: "🇫🇷",
      group: "VD FR",
      status: "Stopped",
    },
    {
      people: "123",
      cadence: "Gateway of Pacific",
      steps: 15,
      createdBy: "Summer Storm",
      groupFlag: "🇬🇧",
      group: "VD UK",
      status: "In progress",
    },
];

export default function ScrollableCards() {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    // console.log("jhjjhjh", direction);
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -300 : 300; 
      scrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    } else {
    }
  };

  return (
    <>
    <Box sx={{ position: "relative", width: "100%", overflow: "hidden" }}>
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
      </IconButton>

      <Box
        component="div" 
        ref={scrollRef}
        sx={{
          display: "flex",
          gap: 2,
          overflowX: "auto",
          scrollBehavior: "smooth",
          px: 6,
          py: 2,
          "&::-webkit-scrollbar": { display: "none" }, // Hide scrollbar
          "-ms-overflow-style": "none", // Hide scrollbar for IE/Edge
          "scrollbar-width": "none", // Hide scrollbar for Firefox
        }}
      >
        {cards.map((card, index) => (
          <Card
            key={index}
            sx={{
              minWidth: 260,
              height: 150,
              flexShrink: 0,
              borderRadius: 3,
              boxShadow: 3,
              background: card.color,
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
              <Box>
                <Typography variant="subtitle2" fontWeight={600}>
                  {card.title}
                </Typography>
                <Typography variant="caption">{card.subtitle}</Typography>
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
              >
                {card.button}
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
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
      </IconButton>
    </Box>
    <TableContainer component={Paper} sx={{ overflowX: "auto" }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell><strong>PEOPLE</strong></TableCell>
            <TableCell><strong>CADENCE NAME</strong></TableCell>
            <TableCell><strong>STEPS</strong></TableCell>
            <TableCell><strong>CREATED BY</strong></TableCell>
            <TableCell><strong>GROUP</strong></TableCell>
            <TableCell><strong>STATUS</strong></TableCell>
            <TableCell><strong>ACTION</strong></TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {rows.map((row, index) => (
            <TableRow
              key={index}
              hover
              sx={{
                "&:nth-of-type(even)": { backgroundColor: "#f9fbff" },
              }}
            >
              <TableCell>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    bgcolor: "#e0f7fa",
                    borderRadius: "12px", 
                    px: 1.5,
                    py: 0.5,
                    width: "fit-content",
                  }}
                >
              <Avatar sx={{ bgcolor: "#e0e0e0", color: "black", width: 24, height: 24, fontSize: 14 }}>
                👥
              </Avatar>
              <Typography fontWeight={400}>{row.people}</Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Typography sx={{fontSize: 14 }} fontWeight={600}>{row.cadence}</Typography>
              </TableCell>
              <TableCell>{row.steps}</TableCell>
              <TableCell>{row.createdBy}</TableCell>
              <TableCell>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Avatar
                    src={"https://flagcdn.com/w20/fr.png"}   // <-- flag image URL here
                    alt="flag"
                    sx={{ width: 20, height: 20 }}
                    variant="circular"
                  />
                  <Typography sx={{fontSize:14}}>{row.group}</Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    bgcolor:
                      row.status === "In progress"
                        ? "#2dd4bf"
                        : row.status === "Paused"
                        ? "#facc15"
                        : row.status === "Stopped"
                        ? "#f87171"
                        : "#e0e0e0",
                    color: "#fff",
                    px: 1.5,
                    py: 0.5,
                    borderRadius: "8px",
                    fontWeight: 500,
                    fontSize: "0.8rem",
                    gap: 0.5,
                    minWidth: "90px",
                    justifyContent: "center",
                  }}
                >
                  {row.status}
                  {row.status === "Paused" && (
                    <PauseCircleIcon sx={{ fontSize: 16 }} />
                  )}
                  {row.status === "Stopped" && (
                    <StopCircleIcon sx={{ fontSize: 16 }} />
                  )}
                </Box>
              </TableCell>
              <TableCell>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <IconButton
                    sx={{
                      bgcolor: "#e6f0ff",
                      "&:hover": { bgcolor: "#cfe2ff" },
                    }}
                  >
                    <PauseCircleIcon sx={{ color: "#1e40af" }} />
                  </IconButton>
                  <IconButton
                    sx={{
                      bgcolor: "#e6f0ff",
                      "&:hover": { bgcolor: "#cfe2ff" },
                    }}
                  >
                    <StopCircleIcon sx={{ color: "#1e40af" }} />
                  </IconButton>
                  <IconButton
                    sx={{
                      bgcolor: "#e6f0ff",
                      "&:hover": { bgcolor: "#cfe2ff" },
                    }}
                  >
                    <MoreHorizIcon sx={{ color: "#1e40af" }} />
                  </IconButton>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination
        component="div"
        count={20}
        page={1}
        // onPageChange={handleChangePage}
        // rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[50]} // Only show 50 per page
      />
    </TableContainer >
    </>
  );
}