


const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const { MongoClient, ServerApiVersion, MongoClientClosedError, ObjectId } = require("mongodb");
const admin = require("firebase-admin");

// require("dotenv").config();
dotenv.config();

const stripe = require("stripe")(process.env.PAYMENT_GATEWAY_KEY);

const app = express();
const port = process.env.PORT || 3000;

// middleware
// app.use(cors());
app.use(cors({
  origin: ['http://localhost:5173', 'https://snazzy-starship-26240c.netlify.app', 'https://assignment-12-8c9e6.web.app'], 
  credentials: true
}));

app.use(express.json());

//firebase //settings/service account copy/jwt
// var serviceAccount = require("path/to/serviceAccountKey.json");

const serviceAccount = require("./firebase-admin-key-as-12-.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
//firebase //settings/service account copy end

//dbcopy
// MMFkLptjPhB6jY91
// tourDB

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.8in8qsb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const toursCollection = client.db("tourDB").collection("tours");
       const usersCollection = client.db("tourDB").collection("users");

    //add mine start
    const paymentsCollection = client.db("tourDB").collection("payments");
    const trackingsCollection = client.db("tourDB").collection("trackings");

    const pakagesCollection = client.db("tourDB").collection("pakages");
    const guidesCollection = client.db("tourDB").collection("guides");

    // const storiesCollection = client.db("tourDB").collection("stories");
       // const pendingsCollection = client.db("tourDB").collection("pendings");

    //jwt
    // custom middlewares
    const verifyFBToken = async (req, res, next) => {
      const authHeader = req.headers.authorization;
      //add supp
      console.log(authHeader);

      if (!authHeader) {
        return res.status(401).send({ message: "unauthorized access" });
      }
      const token = authHeader.split(" ")[1];
      if (!token) {
        return res.status(401).send({ message: "unauthorized access" });
      }

      // verify the token
      try {
        const decoded = await admin.auth().verifyIdToken(token);
        req.decoded = decoded;
        next();
      } catch (error) {
        return res.status(403).send({ message: "forbidden access" });
      }
    };

    //end jwt//thik

    //  verifyAdmin

      const verifyAdmin = async (req, res, next) => {
        const email = req.decoded.email;
        const query = { email }
        const user = await usersCollection.findOne(query);
        if (!user || user.role !== 'admin') {
            return res.status(403).send({ message: 'forbidden access' })
        }
        next();
    }
    // verifyGuide
       const verifyGuides = async (req, res, next) => {
            const email = req.decoded.email;
            const query = { email }
            const user = await usersCollection.findOne(query);
            if (!user || user.role !== 'guide') {
                return res.status(403).send({ message: 'forbidden access' })
            }
            next();
        }




    
    //thik
    //users /register/imageupload/module
    app.post("/users", async (req, res) => {
      const email = req.body.email;
      const userExists = await usersCollection.findOne({ email });
      if (userExists) {
        // update last log in
        return res.status(200).send({ message: "User already exists", inserted: false });
      }
      const user = req.body;
      const result = await usersCollection.insertOne(user);
      res.send(result);
    });
    //users /register/imageupload end

    //admin/users/role/ update/module
       //thik
    app.get("/users/search", async (req, res) => {
      const emailQuery = req.query.email;
      if (!emailQuery) {
        return res.status(400).send({ message: "Missing email query" });
      }

      const regex = new RegExp(emailQuery, "i"); // case-insensitive partial match

      try {
        const users = await usersCollection
          .find({ email: { $regex: regex } })
          // .project({ email: 1, createdAt: 1, role: 1 })
          .limit(10)
          .toArray();
        res.send(users);
      } catch (error) {
        console.error("Error searching users", error);
        res.status(500).send({ message: "Error searching users" });
      }
    });
    //admin/users/role/ update/module
      //thik
    //  app.patch("/users/:id/role", verifyFBToken, verifyAdmin, async (req, res) => {
     //  app.patch("/users/:id/role", verifyFBToken,  async (req, res) => {

    app.patch("/users/:id/role", async (req, res) => {
      const { id } = req.params;
      const { role } = req.body;

      if (!["admin", "user"].includes(role)) {
        return res.status(400).send({ message: "Invalid role" });
      }

      try {
        const result = await usersCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { role } }
        );
        res.send({ message: `User role updated to ${role}`, result });
      } catch (error) {
        console.error("Error updating user role", error);
        res.status(500).send({ message: "Failed to update user role" });
      }
    });
    //admin/users/role/ update/module end

    //role//thik
    // GET: Get user role by email

    app.get("/users/:email/role", async (req, res) => {
      try {
        const email = req.params.email;

        if (!email) {
          return res.status(400).send({ message: "Email is required" });
        }

        const user = await usersCollection.findOne({ email });

        if (!user) {
          return res.status(404).send({ message: "User not found" });
        }

        res.send({ role: user.role || "user" });
      } catch (error) {
        console.error("Error getting user role:", error);
        res.status(500).send({ message: "Failed to get role" });
      }
    });

    //admin/users/role/ hide/module end



    //level1/no change

  // app.get("/tours", async (req, res) => {
  //     try {
      
  //      const userEmail = req.query.email;
  //       // const query = userEmail ? { email: userEmail } : {};

  //       const query = userEmail ? { touristEmail: userEmail } : {};
  //       console.log(userEmail);
  //       const options = {
  //         sort: { createdAt: -1 },
  //       };

  //       const result = await toursCollection.find(query, options).toArray();

  //       res.send(result);
  //     } catch (error) {
  //       console.error("error fetching pakeges", error);
  //       res.status(500).send({ message: "failed to get pakage" });
  //     }
  //   });




   //add modul//thik 1//tours 
   ////tourist sob data pabe    

    // app.get('/tours', verifyFBToken, async (req, res) =>{

    // app.get("/tours", async (req, res) => {
    //   try {
    //     const userEmail = req.query.email;

    //     const query = userEmail ? {created_by: userEmail} : {};

    //     // const query = userEmail ? { email: userEmail } : {};
    //     // const query = userEmail ? { email: email } : {};
    //     const options = {
    //       sort: { createdAt: -1 },
    //     };

    //     const result = await toursCollection.find(query, options).toArray();

       
    //     res.send(result);
    //   } catch (error) {
    //     console.error("error fetching pakeges", error);
    //     res.status(500).send({ message: "failed to get pakage" });
    //   }
    // });

    

//final
//ad30


  app.get('/tours', verifyFBToken, async (req, res) => {
            try {
                const { email, payment_status, delivery_status } = req.query;
                let query = {}
                if (email) {
                    query = { created_by: email }
                    
                    // query = { email: userEmail }

                    // query = { email: email }
                }

                if (payment_status) {
                    query.payment_status = payment_status
                }

                if (delivery_status) {
                    query.status = delivery_status
                }

                const options = {
                    sort: { createdAt: -1 }, // Newest first
                };

                console.log('tours query', req.query, query)

                // const parcels = await toursCollection.find(query, options).toArray();
                // res.send(parcels);

                const booking = await toursCollection.find(query, options).toArray();
                res.send(booking);
            } catch (error) {
                console.error('Error fetching parcels:', error);
                res.status(500).send({ message: 'Failed to get parcels' });
            }
        });


//ad30 end






    //nai
    // app.get("/tours/id", async (req, res) => {
    //   try {
    //     const userEmail = req.query.email;

    //     // const query = userEmail ? {created_by: userEmail} : {};
    //     const query = userEmail ? { email: userEmail } : {};
    //     const options = {
    //       sort: { createdAt: -1 },
    //     };

    //     const result = await toursCollection.find(query, options).toArray();

       
    //     res.send(result);
    //   } catch (error) {
    //     console.error("error fetching pakeges", error);
    //     res.status(500).send({ message: "failed to get pakage" });
    //   }
    // });


    //ad30

      // GET: Get a specific parcel by ID
    

        // app.get('/tours/:id', async (req, res) => {
        //     try {
        //         const id = req.params.id;         

        //         const booking = await toursCollection.findOne({ _id: new ObjectId(id) });
                   
        //         if (!booking) {
        //             return res.status(404).send({ message: 'Parcel not found' });
        //         }

        //         res.send(booking);
        //     } catch (error) {
        //         console.error('Error fetching parcel:', error);
        //         res.status(500).send({ message: 'Failed to fetch parcel' });
        //     }
        // });


   //ad30 end


   //final end

   // // tourist story 
    //story/chat
   //  //level1 //no change

    // app.get('/tours', async (req, res) => {

    app.get("/story", async (req, res) => {
      try {
        const randomStories = await toursCollection.aggregate([{ $sample: { size: 4 } }]).toArray();
        res.send(randomStories);
      } catch (error) {
        res.status(500).send({ message: "Server error" });
      }
    });



    //touristview
    app.get("/story/:id", async (req, res) => {
  try {
    const id = req.params.id;
    // const id = req.params.touristEmail;
    const query = { _id: new ObjectId(id) };

    // const query = { _id: new ObjectId(touristEmail) };
    

    const result = await toursCollection.findOne(query);
    res.send(result);
  } catch (error) {
    console.error("Error fetching package by ID", error);
    res.status(500).send({ message: "Failed to get package" });
  }
});

//2
//     app.get("/story/:id", async (req, res) => {
//   const id = new ObjectId(req.params.id);
//   const result = await toursCollection.findOne({ _id: id });
//   res.send(result);
// });

    //touristvew



    // app.get("/story/:id", async (req, res) => {
    //   try {
    //     const id = req.params.id;

    //     // const parcel = await toursCollection.findOne({ _id: new ObjectId(id) });
    //     const result = await toursCollection.findOne({ _id: new ObjectId(id) });

    //     // if (!parcel) {

    //     if (!result) {
    //       return res.status(404).send({ message: "booking not found" });
    //     }

    //     // res.send(parcel);

    //     res.send(result);
    //   } catch (error) {
    //     console.error("Error fetching booking:", error);
    //     res.status(500).send({ message: "Failed to fetch booking" });
    //   }
    // });

    //Touristdashboardsection//manageprofile/chat//thik //level1/no change
     //thik
   
    app.patch("/tours/:email", async (req, res) => {
      const email = req.params.email; // :email part
      const updatedData = req.body;

      const result = await toursCollection.updateOne(
        { email: email }, // match document by email
        { $set: updatedData } // update these fields
      );

      res.send(result);
    });

 


    
 



    //bookingForm//chat//thik//
//payna

    app.post("/tours", async (req, res) => {
      try {
        // const booking = req.body;

        const bookingData = req.body;
        // booking.status = "pending"; 

      bookingData.status = "pending"; // default status
        // const result = await toursCollection.insertOne(booking);

        const result = await toursCollection.insertOne(bookingData);
        res.status(201).send({
          success: true,
          message: "Booking saved successfully",
          insertedId: result.insertedId,
        });
      } catch (err) {
        console.error("Booking Error:", err);
        res.status(500).send({ success: false, message: "Server error" });
      }
    });


    
    //bookingform//step3

    // app.post("/tours", async (req, res) => {
    //   try {
    //     const booking = req.body;      
    //     booking.status = "pending"; 
    //     const result = await toursCollection.insertOne(booking);       
    //     res.status(201).send({
    //       success: true,
    //       message: "Booking saved successfully",
    //       insertedId: result.insertedId,
    //     });
    //   } catch (err) {
    //     console.error("Booking Error:", err);
    //     res.status(500).send({ success: false, message: "Server error" });
    //   }
    // });

    //bookingform
    

    //mybooking
    // /modul //tours data
    //thik
    // app.get('/tours', async (req, res) =>{

    // app.get("/my-bookings", async (req, res) => {
    //   try {
      
    //    const userEmail = req.query.email;
    //     const query = userEmail ? { email: userEmail } : {};
    //     console.log(userEmail);
    //     const options = {
    //       sort: { createdAt: -1 },
    //     };

    //     const result = await guidesCollection.find(query, options).toArray();

    //     res.send(result);
    //   } catch (error) {
    //     console.error("error fetching pakeges", error);
    //     res.status(500).send({ message: "failed to get pakage" });
    //   }
    // });


    //guides r change hoyce

    // app.get("/my-bookings", async (req, res) => {
    //   try {
      
    //   //  const userEmail = req.query.email;
    //    const email = req.query.email;
    //     // const query = userEmail ? { email: userEmail } : {};
        
    //     // const query = email ? { email: email} : {};

    //     const query = userEmail ? { touristemail: userEmail } : {};

    //     console.log(email);
    //     const options = {
    //       sort: { createdAt: -1 },
    //     };

    //     const result = await toursCollection.find(query, options).toArray();

    //     res.send(result);
    //   } catch (error) {
    //     console.error("error fetching pakeges", error);
    //     res.status(500).send({ message: "failed to get pakage" });
    //   }
    // });


    //mybokings ase
    // app.get("/my-bookings", async (req, res) => {
    //   try {
      
    //    const userEmail = req.query.email;
    
        
    //     const query = userEmail ? { touristEmail: userEmail } : {};

   

    //     console.log(userEmail);
    //     const options = {
    //       sort: { createdAt: -1 },
    //     };

    //     const result = await toursCollection.find(query, options).toArray();

    //     res.send(result);
    //   } catch (error) {
    //     console.error("error fetching pakeges", error);
    //     res.status(500).send({ message: "failed to get pakage" });
    //   }
    // });





    //mybookings //step3 final asce
    app.get("/my-bookings", async (req, res) => {
      try {
      
       const userEmail = req.query.email;
        const query = userEmail ? { email: userEmail } : {};

        // const query = userEmail ? { touristEmail: userEmail } : {};
        console.log(userEmail);
        const options = {
          sort: { createdAt: -1 },
        };

        const result = await toursCollection.find(query, options).toArray();

        res.send(result);
      } catch (error) {
        console.error("error fetching pakeges", error);
        res.status(500).send({ message: "failed to get pakage" });
      }
    });

   
   
   
   
    //mine/mybooking /delete Tourist Dashboard Page (Protecte

    //thik
    app.delete("/tours/:id", async (req, res) => {
      try {
        const id = req.params.id;

        const result = await toursCollection.deleteOne({ _id: new ObjectId(id) });

        res.send(result);
      } catch (error) {
        console.error("Error deleting booking:", error);
        res.status(500).send({ message: "Failed to delete booking" });
      }
    });



    

    //my-assignedTours//Tour Guide Dashboard Page (Protected)

    //mine chat
   

    // app.get("/tours", async (req, res) => {

    // app.get("/assign", async (req, res) => {
    //   const { guideEmail } = req.query;
    //   if (!guideEmail) return res.status(400).send({ error: "Guide email required" });

    //   const tours = await toursCollection.find({ guideEmail }).toArray();
    //   res.send(tours);
    // });

    //myassignedTours//Tour Guide Dashboard Page (Protected)
    //mine chat
 

    // app.patch("/tours/:id", async (req, res) => {
    //   const { id } = req.params;
    //   const { status } = req.body;

    //   if (!status) return res.status(400).send({ success: false, message: "Status required" });

    //   try {
    //     const result = await toursCollection.updateOne(
    //       { _id: new ObjectId(id) },
    //       { $set: { status } }
    //     );

    //     if (result.modifiedCount > 0) {
    //       res.send({ success: true });
    //     } else {
    //       res.status(404).send({ success: false, message: "Tour not found or already updated" });
    //     }
    //   } catch (err) {
    //     res.status(500).send({ success: false, message: "Update failed" });
    //   }
    // });

    //Payment /Modul
   
    // app.get("/tours/:id", async (req, res) => {
    //   try {
    //     const id = req.params.id;

    //     // const parcel = await toursCollection.findOne({ _id: new ObjectId(id) });
    //     const result = await toursCollection.findOne({ _id: new ObjectId(id) });

    //     // if (!parcel) {

    //     if (!result) {
    //       return res.status(404).send({ message: "booking not found" });
    //     }

    //     // res.send(parcel);

    //     res.send(result);
    //   } catch (error) {
    //     console.error("Error fetching booking:", error);
    //     res.status(500).send({ message: "Failed to fetch booking" });
    //   }
    // });

//payment
  app.get('/tours/:id', async (req, res) => {
            try {
                const id = req.params.id;         
           console.log(id)
                const booking = await toursCollection.findOne({ _id: new ObjectId(id) });
                   
                if (!booking) {
                    return res.status(404).send({ message: 'Parcel not found' });
                }

                res.send(booking);
            } catch (error) {
                console.error('Error fetching parcel:', error);
                res.status(500).send({ message: 'Failed to fetch parcel' });
            }
        });


    //payment  /modul
    // app.get("/payments", verifyFBToken, async (req, res) => {

      app.get('/payments', async (req, res) => {

      try {
        const userEmail = req.query.email;


      //   console.log("decocded", req.decoded);
      //  if (req.decoded.email !== userEmail) {
      //     return res.status(403).send({ message: "forbidden access" });
      //   }

        const query = userEmail ? { email: userEmail } : {};
        const options = { sort: { paid_at: -1 } }; // Latest first

        const payments = await paymentsCollection.find(query, options).toArray();

        // const payments = await toursCollection.find(query, options).toArray();
        res.send(payments);
      } catch (error) {
        console.error("Error fetching payment history:", error);
        res.status(500).send({ message: "Failed to get payments" });
      }
    });

    //payment  /modul
    // POST: Record payment and update parcel status
    app.post("/payments", async (req, res) => {
      try {
        const { bookingId, email, amount, paymentMethod, transactionId } = req.body;



        // const { bookingId, touristEmail, amount, paymentMethod, transactionId } = req.body;
        // const { parcelId, email, amount, paymentMethod, transactionId } = req.body;
       // 1. Update parcel's payment_status
       
        console.log(req.body)
        const updateResult = await toursCollection.updateOne(
          // { _id: new ObjectId(parcelId) },

          { _id: new ObjectId(bookingId) },
          {
            $set: {
              payment_status: "paid",
            },
          }
        );

        if (updateResult.modifiedCount === 0) {
          return res.status(404).send({ message: "Parcel not found or already paid" });
        }

        // 2. Insert payment record
        const paymentDoc = {
          bookingId,
          email,
          // touristEmail,
          amount,
          paymentMethod,
          transactionId,
          paid_at_string: new Date().toISOString(),
          paid_at: new Date(),
        };

        const paymentResult = await paymentsCollection.insertOne(paymentDoc);

      

        res.status(201).send({
          message: "Payment recorded and parcel marked as paid",
          insertedId: paymentResult.insertedId,
        });
      } catch (error) {
        console.error("Payment processing failed:", error);
        res.status(500).send({ message: "Failed to record payment" });
      }
    });

    //payment  /modul

    app.post("/create-payment-intent", async (req, res) => {
      const amountInCents = req.body.amountInCents;
    //  console.log(amountInCents)
     console.log('pay', amountInCents)

      try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount: amountInCents, // Amount in cents
          currency: "usd",
          payment_method_types: ["card"],
        });

        res.json({ clientSecret: paymentIntent.client_secret });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });


    //traking/payment /modul
    app.post("/tracking", async (req, res) => {
      // const { tracking_id, parcel_id, status, message, updated_by = "" } = req.body;

      const { tracking_id, booking_id, status, message, updated_by = '' } = req.body;

      const log = {
        tracking_id,
        // parcel_id: parcel_id ? new ObjectId(parcel_id) : undefined,

        booking_id:booking_id? new ObjectId(booking_id) : undefined,
        status,
        message,
        time: new Date(),
        updated_by,
      };

      const result = await trackingsCollection.insertOne(log);
      // const result = await toursCollection.insertOne(log);
      res.send({ success: true, insertedId: result.insertedId });
    });



    //tracking/step3
    // app.post("/tracking", async (req, res) => {
    //   const { tracking_id, parcel_id, status, message, updated_by = "" } = req.body;

    //   const log = {
    //     tracking_id,
    //     parcel_id: parcel_id ? new ObjectId(parcel_id) : undefined,
    //     status,
    //     message,
    //     time: new Date(),
    //     updated_by,
    //   };

    //   const result = await trackingsCollection.insertOne(log);
    //   res.send({ success: true, insertedId: result.insertedId });
    // });




    //defferrent/module

    //pending assign/module
    //  app.post('/pen-assign', async (req, res) => {


  app.get("/trackings/:trackingId", async (req, res) => {
            const trackingId = req.params.trackingId;

            const updates = await trackingsCollection
                .find({ tracking_id: trackingId })
                .sort({ timestamp: 1 }) // sort by time ascending
                .toArray();

            res.json(updates);
        });

        app.post("/trackings", async (req, res) => {
            const update = req.body;

            update.timestamp = new Date(); // ensure correct timestamp
            if (!update.tracking_id || !update.status) {
                return res.status(400).json({ message: "tracking_id and status are required." });
            }

            const result = await trackingsCollection.insertOne(update);
            res.status(201).json(result);
        });





    /// add mine ///thik
    //add chat //CommunityPage/story//thik

    app.patch("/tours/:id/like", async (req, res) => {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid tour ID" });
      }

      try {
        const updateResult = await toursCollection.updateOne(
          { _id: new ObjectId(id) },
          { $inc: { likes: 1 } } // increment likes by 1
        );

        if (updateResult.matchedCount === 0) {
          return res.status(404).json({ error: "Tour not found" });
        }

        res.json({ message: "Tour liked successfully" });
      } catch (error) {
        console.error("Error liking tour:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    });

    //add chat CommunityPage end

    // 2nd add mine chat
  //meetguide /mine/guide api//thik
       app.get("/guides", async (req, res) => {
      try {
        const userEmail = req.query.email;

        // const query = userEmail ? {created_by: userEmail} : {};
        const query = userEmail ? { email: userEmail } : {};

        // const query = userEmail ? { touristEmail: userEmail } : {};
        const options = {
          sort: { createdAt: -1 },
        };
          const result = await guidesCollection.aggregate([{ $sample: { size: 6 } }]).toArray();

      // const result = await guidesCollection.find(query, options).toArray();
        

               res.send(result);
      } catch (error) {
        console.error("error fetching guide", error);
        res.status(500).send({ message: "failed to get gide" });
      }
    });

    //meetguide vew er jonno thik cilo

//     app.post('/guides', async (req, res) => {
//   const newPackage = req.body;
//   const result = await guidesCollection.insertOne(newPackage);
//   res.send(result);
// });


    //guideprofile
      app.get('/guides/:id', async (req, res) => {
            try {
                const id = req.params.id;

                const booking = await guidesCollection.findOne({ _id: new ObjectId(id) });
                   
                if (!booking) {
                    return res.status(404).send({ message: 'Parcel not found' });
                }

                res.send(booking);
            } catch (error) {
                console.error('Error fetching parcel:', error);
                res.status(500).send({ message: 'Failed to fetch parcel' });
            }
        });


    //step3
    // //meetguide /mine/guide api//thik
    

    // app.get("/guides", async (req, res) => {
    //   try {
    //     const userEmail = req.query.email;

    //     // const query = userEmail ? {created_by: userEmail} : {};
    //     const query = userEmail ? { email: userEmail } : {};
    //     const options = {
    //       sort: { createdAt: -1 },
    //     };

    //     // const pakeges = await toursCollection.find(query, options).toArray();
    //     const result = await guidesCollection.find(query, options).toArray();

    //     // const pakeges = await pakegesCollection.find(query,options).toArray();
    //     res.send(result);
    //   } catch (error) {
    //     console.error("error fetching guide", error);
    //     res.status(500).send({ message: "failed to get gide" });
    //   }
    // });

//add mine ourpakage/pakage api//thik
 app.get("/pakages", async (req, res) => {
      try {
        const userEmail = req.query.email;

        // const query = userEmail ? {created_by: userEmail} : {};
        const query = userEmail ? { email: userEmail } : {};

        // const query = userEmail ? { touristEmail: userEmail } : {};
        const options = {
          sort: { createdAt: -1 },
        };
      // const result = await pakagesCollection.find(query, options).toArray();
      
       const result = await pakagesCollection.aggregate([{ $sample: { size: 3 } }]).toArray();

      
        res.send(result);
      } catch (error) {
        console.error("error fetching pakage", error);
        res.status(500).send({ message: "failed to get pakage" });
      }
    });



    //step last ourpakage
    // POST /pakages/thik nai
app.post('/pakages', async (req, res) => {
  const newPackage = req.body;
  const result = await pakagesCollection.insertOne(newPackage);
  res.send(result);
});


 //View Details/mine/
app.get("/pakages/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const query = { _id: new ObjectId(id) };
    // const result = await toursCollection.findOne(query);

    const result = await pakagesCollection.findOne(query);
    res.send(result);
  } catch (error) {
    console.error("Error fetching package by ID", error);
    res.status(500).send({ message: "Failed to get package" });
  }
});


// app.get("/pakages/:id", async (req, res) => {
//   try {
//     const id = req.params.id;

//     const query = { _id: new ObjectId(id) };
//     const result = await toursCollection.findOne(query);

//     if (!result) {
//       return res.status(404).send({ message: "Package not found" });
//     }

//     res.send(result);
//   } catch (error) {
//     console.error("Error fetching package by ID:", error);
//     res.status(500).send({ message: "Failed to get package" });
//   }
// });


    //View Details/mine/ase na
//  app.get("/viewDetails", async (req, res) => {
//       try {
//         // const userEmail = req.query.email;
//         // const userEmail = req.query.touristEmail;
//         const userEmail = req.query.touristEmail;
      

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? {touristEmail: userEmail} : {};

//         // const query = userEmail ? {email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

//         const result = await toursCollection.find(query, options).toArray();

       
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching pakeges", error);
//         res.status(500).send({ message: "failed to get pakage" });
//       }
//     });





    //step3
// //add mine ourpakage/pakage api//thik
//  app.get("/pakages", async (req, res) => {
//       try {
//         const userEmail = req.query.email;

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? { email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

  
//         const result = await pakagesCollection.find(query, options).toArray();

      
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching pakage", error);
//         res.status(500).send({ message: "failed to get pakage" });
//       }
//     });


  



  //tourguideprofile/mine/thik nai


  //asce na
//  app.get("/tourGuideProfile", async (req, res) => {
//       try {
//         const userEmail = req.query.email;

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? { email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

//         const result = await guidesCollection.find(query, options).toArray();

//         // const result = await toursCollection.find(query, options).toArray();
     
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching guideprofile", error);
//         res.status(500).send({ message: "failed to get guideprofile" });
//       }
//     });


    //Tourist Dashboard Page (Protected)///story/mine/chat
    //Add  Stories-//remove


///tourist story 2nd add//thik


// app.get("/tourGuideProfile/:id", async (req, res) => {

// app.get("/guides/:id", async (req, res) => {
//   try {
//     const id = req.params.id;
//     const query = { _id: new ObjectId(id) };
//     // const result = await toursCollection.findOne(query);

//     const result = await guidesCollection.findOne(query);
//     res.send(result);
//   } catch (error) {
//     console.error("Error fetching package by ID", error);
//     res.status(500).send({ message: "Failed to get package" });
//   }
// });



 app.get("/stories", async (req, res) => {
      try {
        const userEmail = req.query.email;

        // const query = userEmail ? {created_by: userEmail} : {};
        const query = userEmail ? { email: userEmail } : {};
        const options = {
          sort: { createdAt: -1 },
        };

        const result = await toursCollection.find(query, options).toArray();

       
        res.send(result);
      } catch (error) {
        console.error("error fetching pakeges", error);
        res.status(500).send({ message: "failed to get pakage" });
      }
    });



// Add new story
app.post("/stories", async (req, res) => {
  const story = req.body;
  const result = await toursCollection.insertOne(story);
  res.send(result);
});



// Get single story by ID
app.get("/stories/:id", async (req, res) => {
  const id = new ObjectId(req.params.id);
  const result = await toursCollection.findOne({ _id: id });
  res.send(result);
});

// Update story title/text and push new images
app.patch("/stories/:id", async (req, res) => {
  const id = new ObjectId(req.params.id);
  const { title, text, newImages } = req.body;

  const updateDoc = {
    $set: { title, text },
    ...(newImages?.length && { $push: { images: { $each: newImages } } }),
  };

  const result = await toursCollection.updateOne({ _id: id }, updateDoc);
  res.send(result);
});



// Remove specific image/editstorytourist
// app.patch("/stories/remove-image/:id", async (req, res) => {

app.patch("/tours/remove-image/:id", async (req, res) => {
  const id = new ObjectId(req.params.id);
  const { imageURL } = req.body;
  const result = await toursCollection.updateOne(
    { _id: id },
    { $pull: { images: imageURL } }
  );
  res.send(result);
});


/// other pull/push
// app.patch("/tours/remove-image/:id", async (req, res) => {
//   try {
//     const id = req.params.id;
//     const { imageUrl } = req.body;

//     const result = await toursCollection.updateOne(
//       { _id: new ObjectId(id) },
//       { $pull: { images: imageUrl } }
//     );

//     if (result.modifiedCount === 0)
//       return res.status(404).json({ error: "Story or photo not found" });

//     res.json({ message: "Photo removed" });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Failed to remove photo" });
//   }
// });

//end

// Delete story/thik

  app.delete("/stories/:id", async (req, res) => {
      try {
        const id = req.params.id;

        const result = await toursCollection.deleteOne({ _id: new ObjectId(id) });

        res.send(result);
      } catch (error) {
        console.error("Error deleting booking:", error);
        res.status(500).send({ message: "Failed to delete booking" });
      }
    });


// Tour Guide Dashboard Page (Protected)
//    // Manage  profile

    app.get("/manage-profileguide", async (req, res) => {
      try {
        const userEmail = req.query.email;

        // const query = userEmail ? {created_by: userEmail} : {};
        const query = userEmail ? { email: userEmail } : {};
        const options = {
          sort: { createdAt: -1 },
        };

        const result= await toursCollection.find(query, options).toArray();

        // const result = await guidesCollection.find(query, options).toArray();
        // const pakeges = await pakegesCollection.find(query,options).toArray();

        res.send(result);
      } catch (error) {
        console.error("error fetching guide", error);
        res.status(500).send({ message: "failed to get gide" });
      }
    });



// UPDATE user (except role/email)
app.put('/manage-profileguide/:email', async (req, res) => {
  const email = req.params.email;
  const updatedData = req.body;
  const updateDoc = {
    $set: {
      name: updatedData.name,
      photoURL: updatedData.photoURL
    }
  };
  // const result = await guidesCollection.updateOne({ email }, updateDoc);

  const result = await toursCollection.updateOne({ email }, updateDoc);
  res.send(result);
});


//Module
   //guidepost/guides hobe/nai
    app.post("/pendings", async (req, res) => {
      const assign = req.body;
      const result = await toursCollection.insertOne(assign);
      res.send(result);
    });

    //beguide
     app.get("/be-guide", async (req, res) => {
      try {
        const userEmail = req.query.email;
        const query = userEmail ? { email: userEmail } : {};
        const options = {
          sort: { createdAt: -1 },
        };
        const result = await guidesCollection.find(query, options).toArray();
        res.send(result);
      } catch (error) {
        console.error("error fetching guide", error);
        res.status(500).send({ message: "failed to get gide" });
      }
    });



    //beguides
    app.post('/guides', async (req, res) => {
            const guides = req.body;
            const result = await guidesCollection.insertOne(guides);
            res.send(result);
        })


    // app.post("/pendings", async (req, res) => {
    //   const assign = req.body;
    //   const result = await pendingsCollection.insertOne(assign);
    //   res.send(result);
    // });

   

    // app.get("/pendings/pending", verifyFBToken,  async (req, res) => {

 
      // change31
      // app.get("/pendings/pending", async (req, res) => {

      app.get("/guides-pending", async (req, res) => {
      try {
        const pendingGuides = await guidesCollection.find({ status: "pending" }).toArray();

        res.send(pendingGuides);
      } catch (error) {
        console.error("Failed to load pending assigns:", error);
        res.status(500).send({ message: "Failed to load pending assign" });
      }
    });

    // app.get("/pendings/pending", async (req, res) => {
    //   try {
    //     const pendingAssign = await pendingsCollection.find({ status: "pending" }).toArray();

    //     res.send(pendingAssign);
    //   } catch (error) {
    //     console.error("Failed to load pending assigns:", error);
    //     res.status(500).send({ message: "Failed to load pending assign" });
    //   }
    // });


   
   
   
  //change31 
 //update //pending assign/module
    // app.patch("/pendings/:id/status", async (req, res) => {

    app.patch("/guides/:id/status", async (req, res) => {
      const { id } = req.params;
      const { status, email } = req.body;
      const query = { _id: new ObjectId(id) };
      const updateDoc = {
        $set: {
          status,
        },
      };

      try {
        // const result = await toursCollection.updateOne(query, updateDoc);
        const result = await guidesCollection.updateOne(query, updateDoc);

        // update user role for accepting assign
        if (status === "active") {
          const userQuery = { email };
          const userUpdateDoc = {
            $set: {
              role: "guide",
            },
          };
          const roleResult = await usersCollection.updateOne(userQuery, userUpdateDoc);
          console.log(roleResult.modifiedCount);
        }

        res.send(result);
      } catch (err) {
        res.status(500).send({ message: "Failed to update pending status" });
      }
    });


    //
    // app.patch("/pendings/:id/status", async (req, res) => {
    //   const { id } = req.params;
    //   const { status, email } = req.body;
    //   const query = { _id: new ObjectId(id) };
    //   const updateDoc = {
    //     $set: {
    //       status,
    //     },
    //   };

    //   try {
    //     const result = await pendingsCollection.updateOne(query, updateDoc);

    //     // update user role for accepting assign
    //     if (status === "active") {
    //       const userQuery = { email };
    //       const userUpdateDoc = {
    //         $set: {
    //           role: "guide",
    //         },
    //       };
    //       const roleResult = await usersCollection.updateOne(userQuery, userUpdateDoc);
    //       console.log(roleResult.modifiedCount);
    //     }

    //     res.send(result);
    //   } catch (err) {
    //     res.status(500).send({ message: "Failed to update pending status" });
    //   }
    // });

    //active-assign //active assign/module
    // app.get("/pendings/active", verifyFBToken, verifyAdmin, async (req, res) => {

    // app.get("/pendings/active", verifyFBToken, async (req, res) => {
      
    // app.get("/pendings/active",  async (req, res) => {
    
    
    
    
      app.get("/guides-active",  async (req, res) => {
      // const result = await toursCollection.find({ status: "active" }).toArray();
      const result = await guidesCollection.find({ status: "active" }).toArray();
      res.send(result);
    });
    // app.get("/pendings/active", verifyFBToken, async (req, res) => {
    //   const result = await pendingsCollection.find({ status: "active" }).toArray();
    //   res.send(result);
    // });




  app.get("/guides/available", async (req, res) => {

  // app.get("/assins/available", async (req, res) => {
            // const { district } = req.query;
            const {guide} = req.query;

            try {
                const result = await guidesCollection
                    .find({
                        // district,

                       guide,
                        // status: { $in: ["approved", "active"] },
                        // work_status: "available",
                    })
                    .toArray();

                res.send(result);
            } catch (err) {
                res.status(500).send({ message: "Failed to load riders" });
            }
        });

        
        app.patch("/guides/:id/status", async (req, res) => {
            const { id } = req.params;
            const { status, email } = req.body;
            const query = { _id: new ObjectId(id) }
            const updateDoc = {
                $set:
                {
                    status
                }
            }

            try {
                const result = await guidesCollection.updateOne(
                    query, updateDoc

                );

                // update user role for accepting rider
                if (status === 'active') {
                    const userQuery = { email };
                    const userUpdateDoc = {
                        $set: {
                            role: 'rider'
                        }
                    };
                    const roleResult = await usersCollection.updateOne(userQuery, userUpdateDoc)
                    console.log(roleResult.modifiedCount)
                }

                res.send(result);
            } catch (err) {
                res.status(500).send({ message: "Failed to update rider status" });
            }
        });


         app.patch("/tours/:id/status", async (req, res) => {
            const bookingId = req.params.id;
            const { status } = req.body;
            const updatedDoc = {
                delivery_status: status
            }

            if (status === 'in_transit') {
                updatedDoc.picked_at = new Date().toISOString()
            }
            else if (status === 'delivered') {
                updatedDoc.delivered_at = new Date().toISOString()
            }

            try {
                const result = await toursCollection.updateOne(
                    { _id: new ObjectId(bookingId) },
                    {
                        $set: updatedDoc
                    }
                );
                res.send(result);
            } catch (error) {
                res.status(500).send({ message: "Failed to update status" });
            }
        });

    



//Module
//beassign/patch

           app.patch("/tours/:id/assign", async (req, res) => {

            const bookingId = req.params.id;
            const {guideId, guideName,  guideEmail} = req.body;

            try {
                // Update 
                await toursCollection.updateOne(
                    { _id: new ObjectId(bookingId) },
                    {
                        $set: {
                           
                            // status: "guide_assigned",
                            delivery_status: "guide_assigned",                       
                           assigned_guide_id: guideId,
                            assigned_guide_email: guideEmail,
                            assigned_guide_name: guideName,
                        },
                    }
                );

                // Update rider
                await guidesCollection.updateOne(
                  // { _id: new ObjectId(guideId) },
                    { _id: new id(guideId) },
                    {
                        $set: {
                            work_status: "in_delivery",
                        },
                    }
                );

                res.send({ message: "Guide assigned" });
            } catch (err) {
                console.error(err);
                res.status(500).send({ message: "Failed to assign rider" });
            }
        });




        //pendingdelivery
         app.get('/guides/tours', async (req, res) => {
            try {
                const email = req.query.email;

                if (!email) {
                    return res.status(400).send({ message: 'guide email is required' });
                }

                const query = {
                    assigned_guide_email: email,
                    delivery_status: { $in: ['guide_assigned', 'in_transit'] },
                };

                const options = {
                    sort: { creation_date: -1 }, // Newest first
                };

                // const parcels = await pendingsCollection.find(query, options).toArray();

                const parcels = await toursCollection.find(query, options).toArray();
                res.send(parcels);
            } catch (error) {
                console.error('Error fetching rider tasks:', error);
                res.status(500).send({ message: 'Failed to get rider tasks' });
            }
        });

        //Completed delivery
        app.get('/guides/completed-tours',  async (req, res) => {
            try {
                const email = req.query.email;

                if (!email) {
                    return res.status(400).send({ message: 'Rider email is required' });
                }

                const query = {
                    assigned_rider_email: email,
                    delivery_status: {
                        $in: ['delivered', 'service_center_delivered']
                    },
                };

                const options = {
                    sort: { creation_date: -1 }, // Latest first
                };

                const completedParcels = await toursCollection.find(query, options).toArray();

                res.send(completedParcels);

            } catch (error) {
                console.error('Error loading completed parcels:', error);
                res.status(500).send({ message: 'Failed to load completed deliveries' });
            }
        });



// Admin Dashboard Page (Protected)
//Manage  profile - // Admin

    app.get('/tours/delivery/status-count', async (req, res) => {
            const pipeline = [
                {
                    $group: {
                        _id: '$delivery_status',
                        count: {
                            $sum: 1
                        }
                    }
                },
                {
                    $project: {
                        status: '$_id',
                        count: 1,
                        _id: 0
                    }
                }
            ];

            const result = await toursCollection.aggregate(pipeline).toArray();
            res.send(result);
        })


// Manage Candidates// Admin

// Manage Candidatesend


//alltrips
    // app.get("/all-trips", async (req, res) => {
    //   try {
      
    //    const userEmail = req.query.email;
    //     const query = userEmail ? { email: userEmail } : {};

    //     // const query = userEmail ? { touristEmail: userEmail } : {};

    //     console.log(userEmail);
    //     const options = {
    //       sort: { createdAt: -1 },
    //     };

    //     const result = await pakagesCollection.find(query, options).toArray();

    //     res.send(result);
    //   } catch (error) {
    //     console.error("error fetching pakeges", error);
    //     res.status(500).send({ message: "failed to get pakage" });
    //   }
    // });

//ase na
 app.get("/all-trips", async (req, res) => {
      try {
        const userEmail = req.query.email;

        // const query = userEmail ? {created_by: userEmail} : {};
        // const query = userEmail ? { email: userEmail } : {};

        const query = userEmail ? { touristEmail: userEmail } : {};
        const options = {
          sort: { createdAt: -1 },
        };

  
        const result = await pakagesCollection.find(query, options).toArray();

      //  const result = await pakagesCollection.aggregate([{ $sample: { size: 3 } }]).toArray();

      
        res.send(result);
      } catch (error) {
        console.error("error fetching pakage", error);
        res.status(500).send({ message: "failed to get pakage" });
      }
    });
    //alltrips
app.post('/all-trips', async (req, res) => {
  const newPackage = req.body;
  const result = await pakagesCollection.insertOne(newPackage);
  res.send(result);
});


///managestory tourist asce
 app.get("/managestory-tourist", async (req, res) => {
      try {
        const userEmail = req.query.email;

        // const query = userEmail ? {created_by: userEmail} : {};
        const query = userEmail ? { email: userEmail } : {};
        const options = {
          sort: { createdAt: -1 },
        };

        const result = await toursCollection.find(query, options).toArray();

       
        res.send(result);
      } catch (error) {
        console.error("error fetching pakeges", error);
        res.status(500).send({ message: "failed to get pakage" });
      }
    });

    //ase na
    app.patch("/editstory-tourist/remove-image/:id", async (req, res) => {
  const id = new ObjectId(req.params.id);
  const { imageURL } = req.body;
  const result = await toursCollection.updateOne(
    { _id: id },
    { $pull: { images: imageURL } }
  );
  res.send(result);
});


//end add mine

  }
   catch (error) {
    console.log(error);
  } finally {
  }


  
}
run().catch(console.dir);

//dbcopy end

// root route
app.get("/", (req, res) => {
  res.send("Tourism Server is Running!");
});

// server start
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});




















// const express = require("express");
// const cors = require("cors");
// const dotenv = require("dotenv");

// const { MongoClient, ServerApiVersion, MongoClientClosedError, ObjectId } = require("mongodb");
// const admin = require("firebase-admin");

// // require("dotenv").config();
// dotenv.config();

// const stripe = require("stripe")(process.env.PAYMENT_GATEWAY_KEY);

// const app = express();
// const port = process.env.PORT || 3000;

// // middleware
// app.use(cors());
// app.use(express.json());

// //firebase //settings/service account copy/jwt
// // var serviceAccount = require("path/to/serviceAccountKey.json");

// const serviceAccount = require("./firebase-admin-key-as-12-.json");

// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount),
// });
// //firebase //settings/service account copy end

// //dbcopy
// // MMFkLptjPhB6jY91
// // tourDB

// const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.8in8qsb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;


// const client = new MongoClient(uri, {
//   serverApi: {
//     version: ServerApiVersion.v1,
//     strict: true,
//     deprecationErrors: true,
//   },
// });

// async function run() {
//   try {
//     // Connect the client to the server	(optional starting in v4.7)
//     await client.connect();

//     const toursCollection = client.db("tourDB").collection("tours");

//     //add mine start
//     const paymentsCollection = client.db("tourDB").collection("payments");
//     const trackingsCollection = client.db("tourDB").collection("trackings");
//     const usersCollection = client.db("tourDB").collection("users");
//     // const pendingsCollection = client.db("tourDB").collection("pendings");

//     const pakagesCollection = client.db("tourDB").collection("pakages");
//     const guidesCollection = client.db("tourDB").collection("guides");
//     // const storiesCollection = client.db("tourDB").collection("stories");

//     //jwt
//     // custom middlewares
//     const verifyFBToken = async (req, res, next) => {
//       const authHeader = req.headers.authorization;
//       //add supp
//       console.log(authHeader);

//       if (!authHeader) {
//         return res.status(401).send({ message: "unauthorized access" });
//       }
//       const token = authHeader.split(" ")[1];
//       if (!token) {
//         return res.status(401).send({ message: "unauthorized access" });
//       }

//       // verify the token
//       try {
//         const decoded = await admin.auth().verifyIdToken(token);
//         req.decoded = decoded;
//         next();
//       } catch (error) {
//         return res.status(403).send({ message: "forbidden access" });
//       }
//     };

//     //end jwt//thik

//     //  verifyAdmin

//     //   const verifyAdmin = async (req, res, next) => {
//     //     const email = req.decoded.email;
//     //     const query = { email }
//     //     const user = await usersCollection.findOne(query);
//     //     if (!user || user.role !== 'admin') {
//     //         return res.status(403).send({ message: 'forbidden access' })
//     //     }
//     //     next();
//     // }
//     // verifyAdmin




    
//     //thik
//     //users /register/imageupload/module
//     app.post("/users", async (req, res) => {
//       const email = req.body.email;
//       const userExists = await usersCollection.findOne({ email });
//       if (userExists) {
//         // update last log in
//         return res.status(200).send({ message: "User already exists", inserted: false });
//       }
//       const user = req.body;
//       const result = await usersCollection.insertOne(user);
//       res.send(result);
//     });
//     //users /register/imageupload end

//     //admin/users/role/ update/module
//        //thik
//     app.get("/users/search", async (req, res) => {
//       const emailQuery = req.query.email;
//       if (!emailQuery) {
//         return res.status(400).send({ message: "Missing email query" });
//       }

//       const regex = new RegExp(emailQuery, "i"); // case-insensitive partial match

//       try {
//         const users = await usersCollection
//           .find({ email: { $regex: regex } })
//           // .project({ email: 1, createdAt: 1, role: 1 })
//           .limit(10)
//           .toArray();
//         res.send(users);
//       } catch (error) {
//         console.error("Error searching users", error);
//         res.status(500).send({ message: "Error searching users" });
//       }
//     });
//     //admin/users/role/ update/module
//       //thik
//     //  app.patch("/users/:id/role", verifyFBToken, verifyAdmin, async (req, res) => {
//      //  app.patch("/users/:id/role", verifyFBToken,  async (req, res) => {

//     app.patch("/users/:id/role", async (req, res) => {
//       const { id } = req.params;
//       const { role } = req.body;

//       if (!["admin", "user"].includes(role)) {
//         return res.status(400).send({ message: "Invalid role" });
//       }

//       try {
//         const result = await usersCollection.updateOne(
//           { _id: new ObjectId(id) },
//           { $set: { role } }
//         );
//         res.send({ message: `User role updated to ${role}`, result });
//       } catch (error) {
//         console.error("Error updating user role", error);
//         res.status(500).send({ message: "Failed to update user role" });
//       }
//     });
//     //admin/users/role/ update/module end

//     //role//thik
//     // GET: Get user role by email

//     app.get("/users/:email/role", async (req, res) => {
//       try {
//         const email = req.params.email;

//         if (!email) {
//           return res.status(400).send({ message: "Email is required" });
//         }

//         const user = await usersCollection.findOne({ email });

//         if (!user) {
//           return res.status(404).send({ message: "User not found" });
//         }

//         res.send({ role: user.role || "user" });
//       } catch (error) {
//         console.error("Error getting user role:", error);
//         res.status(500).send({ message: "Failed to get role" });
//       }
//     });

//     //admin/users/role/ hide/module end



//     //level1/no change
//    //add modul//thik 1//tours 
//    ////tourist sob data pabe    

//     // app.get('/tours', verifyFBToken, async (req, res) =>{

//     app.get("/tours", async (req, res) => {
//       try {
//         const userEmail = req.query.email;

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? { email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

//         const result = await toursCollection.find(query, options).toArray();

       
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching pakeges", error);
//         res.status(500).send({ message: "failed to get pakage" });
//       }
//     });

   

   
//     //story/chat//thik/tours data

//     // // tourist er story  //level1 //no change

//     // app.get('/tours', async (req, res) => {

//     app.get("/story", async (req, res) => {
//       try {
//         const randomStories = await toursCollection.aggregate([{ $sample: { size: 4 } }]).toArray();
//         res.send(randomStories);
//       } catch (error) {
//         res.status(500).send({ message: "Server error" });
//       }
//     });

//     //Touristdashboardsection//manageprofile/chat//thik //level1/no change
//      //thik
//     // PATCH /api/users/:email
//     app.patch("/tours/:email", async (req, res) => {
//       const email = req.params.email; // :email part
//       const updatedData = req.body;

//       const result = await toursCollection.updateOne(
//         { email: email }, // match document by email
//         { $set: updatedData } // update these fields
//       );

//       res.send(result);
//     });

//     //Mybooking/chat
    

//     //Mybooking/payment/chat

//     //bookingForm//chat//thik
//     // POST /api/bookings
//     // POST /api/bookings — Save new booking

//     app.post("/tours", async (req, res) => {
//       try {
//         const booking = req.body;
//         booking.status = "pending"; // default status
//         const result = await toursCollection.insertOne(booking);
//         res.status(201).send({
//           success: true,
//           message: "Booking saved successfully",
//           insertedId: result.insertedId,
//         });
//       } catch (err) {
//         console.error("Booking Error:", err);
//         res.status(500).send({ success: false, message: "Server error" });
//       }
//     });

//     //bookingform
    

//     //mybooking
//     // /modul //tours data
//     //thik
//     // app.get('/tours', async (req, res) =>{

//     // app.get("/my-bookings", async (req, res) => {
//     //   try {
      
//     //    const userEmail = req.query.email;
//     //     const query = userEmail ? { email: userEmail } : {};
//     //     console.log(userEmail);
//     //     const options = {
//     //       sort: { createdAt: -1 },
//     //     };

//     //     const result = await guidesCollection.find(query, options).toArray();

//     //     res.send(result);
//     //   } catch (error) {
//     //     console.error("error fetching pakeges", error);
//     //     res.status(500).send({ message: "failed to get pakage" });
//     //   }
//     // });


//     //guides r change hoyce

//     app.get("/my-bookings", async (req, res) => {
//       try {
      
//        const userEmail = req.query.email;
//         // const query = userEmail ? { email: userEmail } : {};
//         const query = userEmail ? { touristEmail: userEmail } : {};
//         console.log(userEmail);
//         const options = {
//           sort: { createdAt: -1 },
//         };

//         const result = await toursCollection.find(query, options).toArray();

//         res.send(result);
//       } catch (error) {
//         console.error("error fetching pakeges", error);
//         res.status(500).send({ message: "failed to get pakage" });
//       }
//     });

//     //mine/mybooking /delete Tourist Dashboard Page (Protecte

//     //thik
//     app.delete("/tours/:id", async (req, res) => {
//       try {
//         const id = req.params.id;

//         const result = await toursCollection.deleteOne({ _id: new ObjectId(id) });

//         res.send(result);
//       } catch (error) {
//         console.error("Error deleting booking:", error);
//         res.status(500).send({ message: "Failed to delete booking" });
//       }
//     });



    

//     //my-assignedTours//Tour Guide Dashboard Page (Protected)

//     //mine chat
//     //GET tours assigned to a guide

//     // app.get("/tours", async (req, res) => {

//     app.get("/assign", async (req, res) => {
//       const { guideEmail } = req.query;
//       if (!guideEmail) return res.status(400).send({ error: "Guide email required" });

//       const tours = await toursCollection.find({ guideEmail }).toArray();
//       res.send(tours);
//     });

//     //myassignedTours//Tour Guide Dashboard Page (Protected)
//     //mine chat
//     // ✅ PATCH to update tour status

//     app.patch("/tours/:id", async (req, res) => {
//       const { id } = req.params;
//       const { status } = req.body;

//       if (!status) return res.status(400).send({ success: false, message: "Status required" });

//       try {
//         const result = await toursCollection.updateOne(
//           { _id: new ObjectId(id) },
//           { $set: { status } }
//         );

//         if (result.modifiedCount > 0) {
//           res.send({ success: true });
//         } else {
//           res.status(404).send({ success: false, message: "Tour not found or already updated" });
//         }
//       } catch (err) {
//         res.status(500).send({ success: false, message: "Update failed" });
//       }
//     });

//     //payment /modul
//     // GET: Get a specific parcel by ID
//     app.get("/tours/:id", async (req, res) => {
//       try {
//         const id = req.params.id;

//         const parcel = await toursCollection.findOne({ _id: new ObjectId(id) });

//         if (!parcel) {
//           return res.status(404).send({ message: "booking not found" });
//         }

//         res.send(parcel);
//       } catch (error) {
//         console.error("Error fetching booking:", error);
//         res.status(500).send({ message: "Failed to fetch booking" });
//       }
//     });

//     //payment  /modul
//     // app.get("/payments", verifyFBToken, async (req, res) => {
//       app.get('/payments', async (req, res) => {

//       try {
//         const userEmail = req.query.email;
//         console.log("decocded", req.decoded);
//         if (req.decoded.email !== userEmail) {
//           return res.status(403).send({ message: "forbidden access" });
//         }

//         const query = userEmail ? { email: userEmail } : {};
//         const options = { sort: { paid_at: -1 } }; // Latest first

//         const payments = await paymentsCollection.find(query, options).toArray();
//         res.send(payments);
//       } catch (error) {
//         console.error("Error fetching payment history:", error);
//         res.status(500).send({ message: "Failed to get payments" });
//       }
//     });

//     //payment  /modul
//     // POST: Record payment and update parcel status
//     app.post("/payments", async (req, res) => {
//       try {
//         const { parcelId, email, amount, paymentMethod, transactionId } = req.body;

//         // 1. Update parcel's payment_status
//         const updateResult = await paymentsCollection.updateOne(
//           { _id: new ObjectId(parcelId) },
//           {
//             $set: {
//               payment_status: "paid",
//             },
//           }
//         );

//         if (updateResult.modifiedCount === 0) {
//           return res.status(404).send({ message: "Parcel not found or already paid" });
//         }

//         // 2. Insert payment record
//         const paymentDoc = {
//           bookingId,
//           email,
//           amount,
//           paymentMethod,
//           transactionId,
//           paid_at_string: new Date().toISOString(),
//           paid_at: new Date(),
//         };

//         const paymentResult = await paymentsCollection.insertOne(paymentDoc);

//         res.status(201).send({
//           message: "Payment recorded and parcel marked as paid",
//           insertedId: paymentResult.insertedId,
//         });
//       } catch (error) {
//         console.error("Payment processing failed:", error);
//         res.status(500).send({ message: "Failed to record payment" });
//       }
//     });

//     //payment  /modul

//     app.post("/create-payment-intent", async (req, res) => {
//       const amountInCents = req.body.amountInCents;
//       try {
//         const paymentIntent = await stripe.paymentIntents.create({
//           amount: amountInCents, // Amount in cents
//           currency: "usd",
//           payment_method_types: ["card"],
//         });

//         res.json({ clientSecret: paymentIntent.client_secret });
//       } catch (error) {
//         res.status(500).json({ error: error.message });
//       }
//     });
//     //traking/payment /modul
//     app.post("/tracking", async (req, res) => {
//       const { tracking_id, parcel_id, status, message, updated_by = "" } = req.body;

//       const log = {
//         tracking_id,
//         parcel_id: parcel_id ? new ObjectId(parcel_id) : undefined,
//         status,
//         message,
//         time: new Date(),
//         updated_by,
//       };

//       const result = await trackingsCollection.insertOne(log);
//       res.send({ success: true, insertedId: result.insertedId });
//     });




//     //defferrent/module

//     //pending assign/module
//     //  app.post('/pen-assign', async (req, res) => {

//     app.post("/pendings", async (req, res) => {
//       const assign = req.body;
//       const result = await toursCollection.insertOne(assign);
//       res.send(result);
//     });


//     // app.post("/pendings", async (req, res) => {
//     //   const assign = req.body;
//     //   const result = await pendingsCollection.insertOne(assign);
//     //   res.send(result);
//     // });

   

//     // app.get("/pendings/pending", verifyFBToken,  async (req, res) => {

//     app.get("/pendings/pending", async (req, res) => {
//       try {
//         const pendingAssign = await toursCollection.find({ status: "pending" }).toArray();

//         res.send(pendingAssign);
//       } catch (error) {
//         console.error("Failed to load pending assigns:", error);
//         res.status(500).send({ message: "Failed to load pending assign" });
//       }
//     });

//     // app.get("/pendings/pending", async (req, res) => {
//     //   try {
//     //     const pendingAssign = await pendingsCollection.find({ status: "pending" }).toArray();

//     //     res.send(pendingAssign);
//     //   } catch (error) {
//     //     console.error("Failed to load pending assigns:", error);
//     //     res.status(500).send({ message: "Failed to load pending assign" });
//     //   }
//     // });

//     //update //pending assign/module
//     app.patch("/pendings/:id/status", async (req, res) => {
//       const { id } = req.params;
//       const { status, email } = req.body;
//       const query = { _id: new ObjectId(id) };
//       const updateDoc = {
//         $set: {
//           status,
//         },
//       };

//       try {
//         const result = await toursCollection.updateOne(query, updateDoc);

//         // update user role for accepting assign
//         if (status === "active") {
//           const userQuery = { email };
//           const userUpdateDoc = {
//             $set: {
//               role: "guide",
//             },
//           };
//           const roleResult = await usersCollection.updateOne(userQuery, userUpdateDoc);
//           console.log(roleResult.modifiedCount);
//         }

//         res.send(result);
//       } catch (err) {
//         res.status(500).send({ message: "Failed to update pending status" });
//       }
//     });


//     //
//     // app.patch("/pendings/:id/status", async (req, res) => {
//     //   const { id } = req.params;
//     //   const { status, email } = req.body;
//     //   const query = { _id: new ObjectId(id) };
//     //   const updateDoc = {
//     //     $set: {
//     //       status,
//     //     },
//     //   };

//     //   try {
//     //     const result = await pendingsCollection.updateOne(query, updateDoc);

//     //     // update user role for accepting assign
//     //     if (status === "active") {
//     //       const userQuery = { email };
//     //       const userUpdateDoc = {
//     //         $set: {
//     //           role: "guide",
//     //         },
//     //       };
//     //       const roleResult = await usersCollection.updateOne(userQuery, userUpdateDoc);
//     //       console.log(roleResult.modifiedCount);
//     //     }

//     //     res.send(result);
//     //   } catch (err) {
//     //     res.status(500).send({ message: "Failed to update pending status" });
//     //   }
//     // });

//     //active-assign //active assign/module
//     // app.get("/pendings/active", verifyFBToken, verifyAdmin, async (req, res) => {

//     // app.get("/pendings/active", verifyFBToken, async (req, res) => {
      
//     app.get("/pendings/active",  async (req, res) => {
//       const result = await toursCollection.find({ status: "active" }).toArray();
//       res.send(result);
//     });
//     // app.get("/pendings/active", verifyFBToken, async (req, res) => {
//     //   const result = await pendingsCollection.find({ status: "active" }).toArray();
//     //   res.send(result);
//     // });


//     /// add mine ///
//     //add chat CommunityPage/story//thik

//     app.patch("/tours/:id/like", async (req, res) => {
//       const { id } = req.params;

//       if (!ObjectId.isValid(id)) {
//         return res.status(400).json({ error: "Invalid tour ID" });
//       }

//       try {
//         const updateResult = await toursCollection.updateOne(
//           { _id: new ObjectId(id) },
//           { $inc: { likes: 1 } } // increment likes by 1
//         );

//         if (updateResult.matchedCount === 0) {
//           return res.status(404).json({ error: "Tour not found" });
//         }

//         res.json({ message: "Tour liked successfully" });
//       } catch (error) {
//         console.error("Error liking tour:", error);
//         res.status(500).json({ error: "Internal server error" });
//       }
//     });

//     //add chat CommunityPage end

//     // 2nd add mine chat
 


//     //meetguide /mine/guide api//thik
    

//     app.get("/guides", async (req, res) => {
//       try {
//         const userEmail = req.query.email;

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? { email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

//         // const pakeges = await toursCollection.find(query, options).toArray();
//         const result = await guidesCollection.find(query, options).toArray();

//         // const pakeges = await pakegesCollection.find(query,options).toArray();
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching guide", error);
//         res.status(500).send({ message: "failed to get gide" });
//       }
//     });

// //add mine ourpakage/pakage api//thik
//  app.get("/pakages", async (req, res) => {
//       try {
//         const userEmail = req.query.email;

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? { email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

  
//         const result = await pakagesCollection.find(query, options).toArray();

      
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching pakage", error);
//         res.status(500).send({ message: "failed to get pakage" });
//       }
//     });


  

//   //tourguideprofile/mine/thik nai

//  app.get("/tourGuideProfile", async (req, res) => {
//       try {
//         const userEmail = req.query.email;

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? { email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

//         const result = await guidesCollection.find(query, options).toArray();
     
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching guideprofile", error);
//         res.status(500).send({ message: "failed to get guideprofile" });
//       }
//     });


//     //Tourist Dashboard Page (Protected)///story/mine/chat
//     //Add  Stories-//remove


// ///tourist story 2nd add//thik


//  app.get("/stories", async (req, res) => {
//       try {
//         const userEmail = req.query.email;

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? { email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

//         const result = await toursCollection.find(query, options).toArray();

       
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching pakeges", error);
//         res.status(500).send({ message: "failed to get pakage" });
//       }
//     });



// // Add new story
// app.post("/stories", async (req, res) => {
//   const story = req.body;
//   const result = await toursCollection.insertOne(story);
//   res.send(result);
// });



// // Get single story by ID
// app.get("/stories/:id", async (req, res) => {
//   const id = new ObjectId(req.params.id);
//   const result = await toursCollection.findOne({ _id: id });
//   res.send(result);
// });

// // Update story title/text and push new images
// app.patch("/stories/:id", async (req, res) => {
//   const id = new ObjectId(req.params.id);
//   const { title, text, newImages } = req.body;

//   const updateDoc = {
//     $set: { title, text },
//     ...(newImages?.length && { $push: { images: { $each: newImages } } }),
//   };

//   const result = await toursCollection.updateOne({ _id: id }, updateDoc);
//   res.send(result);
// });

// // Remove specific image
// // app.patch("/stories/remove-image/:id", async (req, res) => {

// app.patch("/tours/remove-image/:id", async (req, res) => {
//   const id = new ObjectId(req.params.id);
//   const { imageURL } = req.body;
//   const result = await toursCollection.updateOne(
//     { _id: id },
//     { $pull: { images: imageURL } }
//   );
//   res.send(result);
// });


// /// other pull/push
// // app.patch("/tours/remove-image/:id", async (req, res) => {
// //   try {
// //     const id = req.params.id;
// //     const { imageUrl } = req.body;

// //     const result = await toursCollection.updateOne(
// //       { _id: new ObjectId(id) },
// //       { $pull: { images: imageUrl } }
// //     );

// //     if (result.modifiedCount === 0)
// //       return res.status(404).json({ error: "Story or photo not found" });

// //     res.json({ message: "Photo removed" });
// //   } catch (error) {
// //     console.error(error);
// //     res.status(500).json({ error: "Failed to remove photo" });
// //   }
// // });

// //end

// // Delete story/thik

//   app.delete("/stories/:id", async (req, res) => {
//       try {
//         const id = req.params.id;

//         const result = await toursCollection.deleteOne({ _id: new ObjectId(id) });

//         res.send(result);
//       } catch (error) {
//         console.error("Error deleting booking:", error);
//         res.status(500).send({ message: "Failed to delete booking" });
//       }
//     });


// // Tour Guide Dashboard Page (Protected)
// //    // Manage  profile

//     app.get("/manage-profileguide", async (req, res) => {
//       try {
//         const userEmail = req.query.email;

//         // const query = userEmail ? {created_by: userEmail} : {};
//         const query = userEmail ? { email: userEmail } : {};
//         const options = {
//           sort: { createdAt: -1 },
//         };

//         // const pakeges = await toursCollection.find(query, options).toArray();
//         const result = await guidesCollection.find(query, options).toArray();

//         // const pakeges = await pakegesCollection.find(query,options).toArray();
//         res.send(result);
//       } catch (error) {
//         console.error("error fetching guide", error);
//         res.status(500).send({ message: "failed to get gide" });
//       }
//     });



// // UPDATE user (except role/email)
// app.put('/manage-profileguide/:email', async (req, res) => {
//   const email = req.params.email;
//   const updatedData = req.body;
//   const updateDoc = {
//     $set: {
//       name: updatedData.name,
//       photoURL: updatedData.photoURL
//     }
//   };
//   const result = await guidesCollection.updateOne({ email }, updateDoc);
//   res.send(result);
// });

// //beassign
//   app.get("/assins/available", async (req, res) => {
//             // const { district } = req.query;
//             const {type} = req.query;

//             try {
//                 const result = await toursCollection
//                     .find({
//                         // district,

//                         type,
//                         // status: { $in: ["approved", "active"] },
//                         // work_status: "available",
//                     })
//                     .toArray();

//                 res.send(result);
//             } catch (err) {
//                 res.status(500).send({ message: "Failed to load riders" });
//             }
//         });


//            app.patch("/tours/:id/assins", async (req, res) => {

//             const bookingId = req.params.id;
//             const {guideId, guideName,  guideEmail} = req.body;

//             try {
//                 // Update parcel
//                 await toursCollection.updateOne(
//                     { _id: new ObjectId(bookingId) },
//                     {
//                         $set: {
//                             delivery_status: "guide_assigned",

//                             // status: "guide_assigned",
//                             assigned_guide_id: guideId,
//                             assigned_guide_email: guideEmail,
//                             assigned_guide_name: guideName,
//                         },
//                     }
//                 );

//                 // Update rider
//                 await toursCollection.updateOne(
//                     { _id: new ObjectId(guideId) },
//                     {
//                         $set: {
//                             work_status: "in_delivery",
//                         },
//                     }
//                 );

//                 res.send({ message: "Guide assigned" });
//             } catch (err) {
//                 console.error(err);
//                 res.status(500).send({ message: "Failed to assign rider" });
//             }
//         });





// // Admin Dashboard Page (Protected)
// //Manage  profile - // Admin

//     app.get('/tours/delivery/status-count', async (req, res) => {
//             const pipeline = [
//                 {
//                     $group: {
//                         _id: '$delivery_status',
//                         count: {
//                             $sum: 1
//                         }
//                     }
//                 },
//                 {
//                     $project: {
//                         status: '$_id',
//                         count: 1,
//                         _id: 0
//                     }
//                 }
//             ];

//             const result = await toursCollection.aggregate(pipeline).toArray();
//             res.send(result);
//         })


// // Manage Candidates// Admin

// // Manage Candidatesend











// //end add mine

//   }
//    catch (error) {
//     console.log(error);
//   } finally {
//   }


  
// }
// run().catch(console.dir);

// //dbcopy end

// // root route
// app.get("/", (req, res) => {
//   res.send("Tourism Server is Running!");
// });

// // server start
// app.listen(port, () => {
//   console.log(`Server is running on port ${port}`);
// });

















